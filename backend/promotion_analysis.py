"""Bias Analysis for Promotion/Appraisal Decisions"""
import pandas as pd
import numpy as np
from typing import Dict, List


class PromotionBiasAnalyzer:
    """Analyzes promotion data for potential biases"""
    
    def __init__(self, df: pd.DataFrame):
        self.df = df
        
    def check_disparities(self) -> List[Dict]:
        """Check for disparities in promotion rates across demographics"""
        results = []
        
        # Overall promotion rate
        total_promoted = len(self.df[self.df['promotion_decision'] == 'Promoted'])
        overall_rate = (total_promoted / len(self.df) * 100) if len(self.df) > 0 else 0
        
        # Check gender disparity
        if 'gender' in self.df.columns:
            gender_check = self._check_attribute_disparity('gender', overall_rate)
            if gender_check:
                results.append(gender_check)
        
        # Check age disparity
        if 'age' in self.df.columns:
            self.df['age_group'] = pd.cut(
                self.df['age'], 
                bins=[0, 30, 40, 50, 100],
                labels=['Under 30', '30-39', '40-49', '50+']
            )
            age_check = self._check_attribute_disparity('age_group', overall_rate)
            if age_check:
                results.append(age_check)
        
        # Check department disparity
        if 'department' in self.df.columns:
            dept_check = self._check_attribute_disparity('department', overall_rate)
            if dept_check:
                results.append(dept_check)
                
        return results
    
    def _check_attribute_disparity(self, attribute: str, overall_rate: float) -> Dict:
        """Check disparity for a specific attribute"""
        groups_data = {}
        max_rate = 0
        min_rate = 100
        
        for group in self.df[attribute].unique():
            if pd.isna(group):
                continue
            
            group_df = self.df[self.df[attribute] == group]
            total = len(group_df)
            promoted = len(group_df[group_df['promotion_decision'] == 'Promoted'])
            rate = (promoted / total * 100) if total > 0 else 0
            
            groups_data[str(group)] = {
                'promotion_rate': round(rate, 2),
                'count': total,
                'promoted': promoted
            }
            
            max_rate = max(max_rate, rate)
            min_rate = min(min_rate, rate)
        
        # Calculate disparity ratio (four-fifths rule)
        disparity_ratio = (min_rate / max_rate) if max_rate > 0 else 1.0
        flagged = disparity_ratio < 0.8
        
        severity = "High" if disparity_ratio < 0.6 else "Medium" if flagged else "Low"
        
        return {
            'attribute': attribute,
            'disparity_ratio': round(disparity_ratio, 2),
            'flagged': flagged,
            'severity': severity,
            'groups': groups_data,
            'message': f"{'⚠️ FLAGGED' if flagged else '✓ OK'}: {attribute.replace('_', ' ').title()} - Disparity ratio: {disparity_ratio:.2f}"
        }
    
    def get_summary_stats(self) -> Dict:
        """Get summary statistics"""
        total = len(self.df)
        promoted = len(self.df[self.df['promotion_decision'] == 'Promoted'])
        not_promoted = total - promoted
        promotion_rate = (promoted / total * 100) if total > 0 else 0
        
        avg_performance = self.df['performance_score'].mean() if 'performance_score' in self.df.columns else 0
        avg_years = self.df['years_in_current_level'].mean() if 'years_in_current_level' in self.df.columns else 0
        
        return {
            'total_records': total,
            'promoted': promoted,
            'not_promoted': not_promoted,
            'promotion_rate': round(promotion_rate, 2),
            'avg_performance_score': round(avg_performance, 1),
            'avg_years_in_level': round(avg_years, 1)
        }
    
    def get_breakdown(self, attribute: str) -> List[Dict]:
        """Get promotion breakdown by attribute"""
        breakdown = []
        
        for group in self.df[attribute].unique():
            if pd.isna(group):
                continue
            
            group_df = self.df[self.df[attribute] == group]
            total = len(group_df)
            promoted = len(group_df[group_df['promotion_decision'] == 'Promoted'])
            rate = (promoted / total * 100) if total > 0 else 0
            
            breakdown.append({
                'group': str(group),
                'total': total,
                'promoted': promoted,
                'promotion_rate': round(rate, 2)
            })
        
        return sorted(breakdown, key=lambda x: x['promotion_rate'], reverse=True)
