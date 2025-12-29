"""LLM-powered bias detection using GPT-128b OSS API"""
import os
import json
import requests
from typing import Dict, List, Any
import pandas as pd


class LLMBiasAnalyzer:
    """Analyze hiring data for bias using GPT-128b OSS API"""
    
    def __init__(self, api_key: str = None, api_endpoint: str = None):
        from dotenv import load_dotenv
        load_dotenv()
        
        self.api_key = api_key or os.getenv("GPT_OSS_API_KEY")
        self.api_endpoint = api_endpoint or os.getenv("GPT_OSS_ENDPOINT", "https://openrouter.ai/api/v1/chat/completions")
        
        if not self.api_key:
            raise ValueError("GPT OSS API key is required")
    
    def analyze_bias(self, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Analyze hiring data for bias patterns using LLM
        
        Args:
            df: DataFrame with hiring records
            
        Returns:
            Dict with LLM analysis results
        """
        # Prepare data summary for LLM
        summary = self._prepare_data_summary(df)
        
        # Create prompt for LLM
        prompt = self._create_bias_detection_prompt(summary)
        
        # Call LLM API
        response = self._call_llm_api(prompt)
        
        # Parse and structure response
        analysis = self._parse_llm_response(response)
        
        return analysis
    
    def _prepare_data_summary(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Prepare comprehensive statistical summary for ANY hiring data format - LLM handles flexibility"""
        print(f"\n🔍 PREPARING DATA SUMMARY FOR LLM ANALYSIS")
        print(f"📊 DataFrame shape: {df.shape}")
        print(f"📋 Columns: {list(df.columns)}")
        print(f"🔢 First 3 rows:\n{df.head(3)}")
        
        # Auto-detect decision column
        decision_col = None
        for col in ['decision', 'Decision', 'status', 'Status', 'outcome', 'Outcome', 'hired', 'Hired']:
            if col in df.columns:
                decision_col = col
                print(f"✅ Found decision column: {decision_col}")
                break
        
        # Create age bands if age column exists
        if 'age' in df.columns:
            df['age_band'] = pd.cut(df['age'], bins=[0, 25, 30, 35, 40, 50, 100], 
                                   labels=['<25', '25-29', '30-34', '35-39', '40-49', '50+'])
        
        # Convert datetime columns to strings for JSON serialization
        df_copy = df.copy()
        for col in df_copy.columns:
            if pd.api.types.is_datetime64_any_dtype(df_copy[col]):
                df_copy[col] = df_copy[col].astype(str)
        
        summary = {
            "total_records": len(df),
            "columns_present": list(df.columns),
            "demographics": {},
            "skill_distributions": {},
            "intersectional_analysis": {},
            "raw_sample": df_copy.head(3).to_dict('records')  # Give LLM examples
        }
        
        # Calculate overall selection rate if decision column found
        if decision_col:
            selected_values = ['Selected', 'selected', 'Hired', 'hired', 'Yes', 'yes', 'Y', '1', 1, True]
            summary["overall_selection_rate"] = df[decision_col].isin(selected_values).mean() * 100
            summary["decision_column"] = decision_col
        else:
            summary["overall_selection_rate"] = None
            summary["decision_column"] = None
        
        # Auto-detect demographic columns (flexible)
        demographic_cols = []
        for col in df.columns:
            col_lower = col.lower()
            if any(keyword in col_lower for keyword in ['gender', 'sex', 'age', 'race', 'ethnicity', 'referral', 
                                                         'source', 'college', 'university', 'education', 'tier',
                                                         'department', 'location', 'background']):
                demographic_cols.append(col)
        print(f"📊 Detected demographic columns: {demographic_cols}")
        
        # Comprehensive gender analysis (flexible column names)
        gender_col = next((c for c in df.columns if c.lower() in ['gender', 'sex']), None)
        if gender_col and decision_col:
            try:
                gender_groups = df.groupby(gender_col)
                gender_stats = {}
                for gender_value, group in gender_groups:
                    selected = group[decision_col].isin(selected_values).sum()
                    total = len(group)
                    selection_rate = (selected / total * 100) if total > 0 else 0
                    gender_stats[str(gender_value)] = {
                        'count': total,
                        'selected': selected,
                        'selection_rate': round(selection_rate, 2)
                    }
                summary['demographics']['gender'] = gender_stats
                print(f"📊 Gender analysis: {gender_stats}")
            except Exception as e:
                print(f"⚠️ Gender analysis failed: {e}")
        
        # Analyze ALL detected demographic columns flexibly
        for dem_col in demographic_cols:
            if decision_col and dem_col != gender_col:  # Already did gender above
                try:
                    dem_groups = df.groupby(dem_col)
                    dem_stats = {}
                    for dem_value, group in dem_groups:
                        selected = group[decision_col].isin(selected_values).sum()
                        total = len(group)
                        selection_rate = (selected / total * 100) if total > 0 else 0
                        dem_stats[str(dem_value)] = {
                            'count': total,
                            'selected': selected,
                            'selection_rate': round(selection_rate, 2)
                        }
                    summary['demographics'][dem_col] = dem_stats
                    print(f"📊 {dem_col} analysis: {dem_stats}")
                except Exception as e:
                    # If aggregation fails, just capture unique values
                    summary['demographics'][dem_col] = {
                        'unique_values': df[dem_col].unique().tolist()[:10],
                        'total_unique': df[dem_col].nunique()
                    }
                    print(f"⚠️ {dem_col} analysis failed: {e}")
        
        # Auto-detect numeric skill/score columns
        score_cols = []
        for col in df.columns:
            col_lower = col.lower()
            if any(keyword in col_lower for keyword in ['score', 'rating', 'skill', 'performance', 'assessment']):
                if pd.api.types.is_numeric_dtype(df[col]):
                    score_cols.append(col)
        
        # Skill/score distributions for detected columns
        for score_col in score_cols:
            try:
                summary['skill_distributions'][score_col] = df[score_col].describe().to_dict()
            except:
                pass
        
        # Intersectional analysis if we have gender and another demographic
        if gender_col and len(demographic_cols) > 1 and decision_col:
            other_dem = next((c for c in demographic_cols if c != gender_col), None)
            if other_dem:
                try:
                    intersect_stats = df.groupby([gender_col, other_dem]).agg({
                        decision_col: lambda x: x.isin(selected_values).mean() * 100,
                        df.columns[0]: 'count'
                    }).round(2).to_dict()
                    summary['intersectional_analysis'][f'{gender_col}_x_{other_dem}'] = intersect_stats
                except:
                    pass
        
        return summary
    
    def _create_bias_detection_prompt(self, summary: Dict[str, Any]) -> str:
        """Create comprehensive prompt for deep LLM bias analysis - handles ANY data format"""
        
        # Build context based on available data
        data_context = f"""
# HIRING DATA SUMMARY
Total Candidates: {summary['total_records']}
"""
        
        if summary.get('overall_selection_rate'):
            data_context += f"Overall Selection Rate: {summary['overall_selection_rate']:.2f}%\n"
        
        if summary.get('columns_present'):
            data_context += f"\n# AVAILABLE DATA FIELDS\n{', '.join(summary['columns_present'])}\n"
        
        if summary.get('raw_sample'):
            data_context += f"\n# SAMPLE RECORDS\n{json.dumps(summary['raw_sample'], indent=2)}\n"
        
        if summary.get('demographics'):
            data_context += f"\n# DEMOGRAPHIC BREAKDOWN\n{json.dumps(summary['demographics'], indent=2)}\n"
        
        if summary.get('skill_distributions'):
            data_context += f"\n# SKILL/SCORE DISTRIBUTIONS\n{json.dumps(summary['skill_distributions'], indent=2)}\n"
        
        if summary.get('intersectional_analysis'):
            data_context += f"\n# INTERSECTIONAL PATTERNS\n{json.dumps(summary['intersectional_analysis'], indent=2)}\n"
        
        prompt = f"""You are Dr. Sarah Chen - PhD in Statistics, JD in Employment Law, 15 years auditing Fortune 500 hiring practices. You've testified as an expert witness in 50+ discrimination cases. Your analyses have been cited by the EEOC in policy recommendations.

{data_context}

# YOUR MISSION
Perform a COMPREHENSIVE bias audit on this hiring data. Adapt your analysis based on what data is available - don't assume specific column names. This is not an academic exercise - real people's careers depend on this analysis. Do NOT provide generic platitudes. Use the ACTUAL DATA PROVIDED.

## Analysis Framework:

1. **DISPARATE IMPACT ANALYSIS**
   - Calculate 4/5ths rule violations (selection rate < 80% of highest group)
   - Identify which demographic groups face systematic exclusion
   - Compute exact percentage point gaps with statistical context
   - Consider legal thresholds for actionable discrimination

2. **MERIT ALIGNMENT CHECK**
   - Do selection rates correlate with objective merit indicators?
   - Are high-scoring candidates from certain groups rejected more often?
   - Look for "qualification inflation" (higher bars for certain groups)
   - Analyze score distributions vs. selection outcomes

3. **INTERSECTIONAL BIAS DETECTION**
   - Identify compound discrimination (e.g., older women vs. younger men)
   - Look for "invisible" disadvantaged intersections
   - Calculate multiplicative vs. additive bias effects

4. **STRUCTURAL PATTERN RECOGNITION**
   - Referral bias creating homogeneous pipelines
   - Educational elitism (Ivy League vs. state schools)
   - Age discrimination patterns (especially 40+ candidates)
   - Salary bias indicators (gender pay gaps in offers)

5. **SEVERITY CLASSIFICATION**
   - HIGH: Legal liability risk, >20pp selection gap, clear disparate impact
   - MEDIUM: Concerning patterns, 10-20pp gap, needs investigation
   - LOW: Minor statistical noise, <10pp gap, likely random variation

# OUTPUT FORMAT (VALID JSON ONLY)
{{
  "executive_summary": "Write 3-4 sentences summarizing the MOST CRITICAL findings using ACTUAL numbers from the data. Be specific about which groups are affected and by how much.",
  
  "bias_findings": [
    {{
      "bias_type": "gender_bias" | "age_bias" | "referral_bias" | "education_bias" | "intersectional_bias" | "department_bias",
      "severity": "High" | "Medium" | "Low",
      "affected_group": "Be SPECIFIC: 'Women 40-49' not 'older candidates'",
      "advantaged_group": "Who benefits from this bias?",
      "selection_rate_gap": "EXACT percentage point difference from data",
      "statistical_significance": "4/5ths rule violation? Chi-square p-value if calculable",
      "evidence": "Reference ACTUAL metrics from the data above. Quote specific numbers for selection rates, skill scores, etc. Show the math.",
      "business_impact": "How does this bias hurt the organization's goals? (talent quality, legal risk, innovation, retention)",
      "legal_risk": "None" | "Low" | "Medium" | "High" | "Critical",
      "actionable_recommendation": "SPECIFIC intervention: 'Implement structured interview rubrics weighted 60% technical/40% cultural fit' NOT 'reduce bias'",
      "success_metrics": "How to measure if the recommendation works (e.g., 'Gender selection gap < 5pp within 6 months')"
    }}
  ],
  
  "overall_risk_assessment": {{
    "risk_score": 0-100,
    "risk_level": "Minimal" | "Low" | "Moderate" | "High" | "Critical",
    "litigation_risk": "Assessment of legal liability exposure",
    "reputational_risk": "Potential for negative publicity or brand damage",
    "talent_risk": "Impact on ability to attract/retain top candidates"
  }},
  
  "priority_recommendations": [
    {{
      "rank": 1-5,
      "intervention": "Specific, actionable change",
      "rationale": "Why this will reduce the identified bias",
      "implementation_difficulty": "Easy" | "Medium" | "Hard",
      "expected_impact": "Quantified expected improvement",
      "timeline": "How long to implement and see results"
    }}
  ],
  
  "data_quality_assessment": {{
    "sample_size_adequate": true | false,
    "concerning_patterns": ["Any red flags in data quality or collection?"],
    "missing_context": ["What additional data would strengthen this analysis?"]
  }}
}}

CRITICAL INSTRUCTIONS:
- Use ONLY the data provided above - no made-up statistics
- Be SPECIFIC with numbers: "Women selected at 45% vs. Men at 78% (33pp gap)" not "women face bias"
- Every finding must reference actual metrics from the summary
- If insufficient data for a conclusion, say so explicitly
- Focus on ACTIONABLE insights, not academic observations
- Consider legal, business, and ethical dimensions
- Output ONLY valid JSON, no markdown formatting or extra text"""
        
        return prompt
    
    def _call_llm_api(self, prompt: str) -> str:
        """Call GPT-128b OSS API"""
        print(f"\n🌐 CALLING LLM API")
        print(f"📡 Endpoint: {self.api_endpoint}")
        print(f"🔑 API Key: {self.api_key[:20]}...")
        print(f"📝 Prompt length: {len(prompt)} characters")
        
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "openai/gpt-4o-mini",
            "messages": [
                {
                    "role": "system",
                    "content": "You are Dr. Sarah Chen, PhD in Statistics and JD in Employment Law, with 15 years auditing Fortune 500 hiring practices. You have testified as an expert witness in 50+ discrimination cases. Your analyses are cited by the EEOC. You provide rigorous, data-driven insights that hold up in court and drive real organizational change. You NEVER provide generic advice - every recommendation is specific, actionable, and grounded in the actual data provided."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0.2,
            "max_tokens": 4000
        }
        
        try:
            print("⏳ Sending request to LLM...")
            response = requests.post(
                self.api_endpoint,
                headers=headers,
                json=payload,
                timeout=60
            )
            print(f"📨 Response status: {response.status_code}")
            response.raise_for_status()
            
            result = response.json()
            llm_response = result['choices'][0]['message']['content']
            print(f"✅ LLM API call successful")
            print(f"📄 Response length: {len(llm_response)} characters")
            print(f"🔍 First 500 chars: {llm_response[:500]}...")
            return llm_response
            
        except requests.exceptions.RequestException as e:
            error_detail = f"LLM API call failed: {str(e)}"
            if hasattr(e, 'response') and e.response is not None:
                error_detail += f" | Status: {e.response.status_code} | Response: {e.response.text}"
            print(f"❌ {error_detail}")
            raise Exception(error_detail)
    
    def _parse_llm_response(self, response: str) -> Dict[str, Any]:
        """Parse JSON response from LLM"""
        try:
            # Extract JSON from response (in case there's extra text)
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            
            if json_start == -1 or json_end == 0:
                raise ValueError("No JSON found in response")
            
            json_str = response[json_start:json_end]
            return json.loads(json_str)
            
        except json.JSONDecodeError as e:
            raise Exception(f"Failed to parse LLM response as JSON: {str(e)}")
