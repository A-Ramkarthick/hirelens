"""
Talk to Your Document - AI Assistant for Hiring Data Analysis
Provides contextual insights and recommendations based on uploaded data
"""
import os
import json
from typing import List, Dict, Optional
import pandas as pd
from datetime import datetime
import httpx
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class TalkToYourDocument:
    """AI assistant that can discuss hiring data and provide recommendations"""
    
    def __init__(self):
        self.api_key = os.getenv("OPENROUTER_API_KEY", "")
        self.api_url = "https://openrouter.ai/api/v1/chat/completions"
        self.model = "openai/gpt-oss-120b:free"
        
        if self.api_key:
            print(f"✅ OpenRouter API key loaded: {self.api_key[:20]}...")
            print(f"🤖 Using model: {self.model} (GPT OSS 120b)")
        else:
            print("⚠️  No OpenRouter API key found in environment")
        
    def _prepare_data_context(self, df: pd.DataFrame, analysis_results: Optional[Dict] = None) -> str:
        """Prepare a concise summary of the hiring data for the LLM"""
        
        context_parts = []
        
        # Basic statistics
        total_records = len(df)
        selected_count = df['decision'].value_counts().get('Selected', 0)
        rejected_count = df['decision'].value_counts().get('Rejected', 0)
        selection_rate = (selected_count / total_records * 100) if total_records > 0 else 0
        
        context_parts.append(f"Dataset Overview:")
        context_parts.append(f"- Total Candidates: {total_records}")
        context_parts.append(f"- Selected: {selected_count} ({selection_rate:.1f}%)")
        context_parts.append(f"- Rejected: {rejected_count}")
        
        # Gender breakdown
        if 'gender' in df.columns:
            gender_stats = df.groupby(['gender', 'decision']).size().unstack(fill_value=0)
            context_parts.append(f"\nGender Breakdown:")
            for gender in gender_stats.index:
                total_gender = gender_stats.loc[gender].sum()
                selected_gender = gender_stats.loc[gender].get('Selected', 0)
                rate = (selected_gender / total_gender * 100) if total_gender > 0 else 0
                context_parts.append(f"- {gender}: {selected_gender}/{total_gender} selected ({rate:.1f}%)")
        
        # Age breakdown
        if 'age' in df.columns:
            df['age_group'] = pd.cut(df['age'], bins=[0, 30, 40, 50, 100], 
                                      labels=['Under 30', '30-39', '40-49', '50+'])
            age_stats = df.groupby(['age_group', 'decision']).size().unstack(fill_value=0)
            context_parts.append(f"\nAge Group Breakdown:")
            for age_group in age_stats.index:
                total_age = age_stats.loc[age_group].sum()
                selected_age = age_stats.loc[age_group].get('Selected', 0)
                rate = (selected_age / total_age * 100) if total_age > 0 else 0
                context_parts.append(f"- {age_group}: {selected_age}/{total_age} selected ({rate:.1f}%)")
        
        # Education tier breakdown
        if 'college_tier' in df.columns:
            tier_stats = df.groupby(['college_tier', 'decision']).size().unstack(fill_value=0)
            context_parts.append(f"\nCollege Tier Breakdown:")
            for tier in tier_stats.index:
                total_tier = tier_stats.loc[tier].sum()
                selected_tier = tier_stats.loc[tier].get('Selected', 0)
                rate = (selected_tier / total_tier * 100) if total_tier > 0 else 0
                context_parts.append(f"- Tier {tier}: {selected_tier}/{total_tier} selected ({rate:.1f}%)")
        
        # Department breakdown
        if 'department' in df.columns:
            dept_stats = df.groupby(['department', 'decision']).size().unstack(fill_value=0)
            context_parts.append(f"\nDepartment Breakdown:")
            for dept in dept_stats.index[:5]:  # Top 5 departments
                total_dept = dept_stats.loc[dept].sum()
                selected_dept = dept_stats.loc[dept].get('Selected', 0)
                rate = (selected_dept / total_dept * 100) if total_dept > 0 else 0
                context_parts.append(f"- {dept}: {selected_dept}/{total_dept} selected ({rate:.1f}%)")
        
        # Add analysis results if provided
        if analysis_results:
            disparity_checks = analysis_results.get('disparity_checks', [])
            if disparity_checks:
                context_parts.append(f"\nDetected Disparities:")
                for check in disparity_checks[:3]:  # Top 3 issues
                    attr = check.get('attribute', '')
                    flagged = check.get('flagged', False)
                    ratio = check.get('disparity_ratio', 0)
                    if flagged:
                        context_parts.append(f"- {attr}: Disparity ratio {ratio:.2f} (FLAGGED)")
            
            warnings = analysis_results.get('integrity_warnings', [])
            if warnings:
                context_parts.append(f"\nData Quality Issues: {len(warnings)} warning(s)")
        
        return "\n".join(context_parts)
    
    async def chat(
        self, 
        user_message: str, 
        df: pd.DataFrame,
        conversation_history: List[Dict[str, str]] = None,
        analysis_results: Optional[Dict] = None
    ) -> Dict[str, str]:
        """
        Process a chat message with context about the hiring data
        
        Args:
            user_message: The user's question or message
            df: DataFrame containing hiring records
            conversation_history: Previous messages in the conversation
            analysis_results: Results from bias analysis (disparity checks, warnings, etc.)
            
        Returns:
            Dict with 'response' and 'error' (if any)
        """
        
        if not self.api_key:
            return {
                "response": "",
                "error": "OpenRouter API key not configured. Please set OPENROUTER_API_KEY environment variable."
            }
        
        try:
            # Prepare data context
            data_context = self._prepare_data_context(df, analysis_results)
            
            # Build system prompt
            system_prompt = f"""You are FairLens HR Assistant, an AI specialized in analyzing hiring data and detecting bias.

You have access to the following hiring data:

{data_context}

Your role is to:
1. Answer questions about the hiring data clearly and concisely
2. Identify potential biases and disparities in the data
3. Provide actionable recommendations to improve fairness
4. Explain statistical concepts in simple terms
5. Be conversational and helpful

Guidelines:
- Use specific numbers and percentages from the data
- Highlight any concerning disparities (e.g., selection rate differences > 20%)
- Reference the "four-fifths rule" (80% rule) when discussing adverse impact
- Suggest concrete actions like blind resume reviews, structured interviews, diverse hiring panels
- Keep responses focused and under 200 words unless asked for details
- Be professional but conversational"""

            # Build message history
            messages = [{"role": "system", "content": system_prompt}]
            
            if conversation_history:
                messages.extend(conversation_history[-6:])  # Last 6 messages for context
            
            messages.append({"role": "user", "content": user_message})
            
            # Call LLM API
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.api_url,
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                        "HTTP-Referer": "https://fairlens-hr.app",
                        "X-Title": "FairLens HR Assistant"
                    },
                    json={
                        "model": self.model,
                        "messages": messages,
                        "temperature": 0.7,
                        "max_tokens": 800,
                    }
                )
                
                if response.status_code != 200:
                    error_msg = f"API error: {response.status_code}"
                    try:
                        error_data = response.json()
                        error_msg = error_data.get('error', {}).get('message', error_msg)
                    except:
                        pass
                    return {"response": "", "error": error_msg}
                
                result = response.json()
                ai_response = result['choices'][0]['message']['content']
                
                return {
                    "response": ai_response,
                    "error": None
                }
                
        except Exception as e:
            return {
                "response": "",
                "error": f"Chat error: {str(e)}"
            }
