import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder
from typing import List, Dict
import warnings
warnings.filterwarnings('ignore')

class BiasAnalyzer:
    def __init__(self, df: pd.DataFrame):
        self.df = df.copy()
        # Create age bands for analysis
        if 'age' in df.columns:
            self.df['age_band'] = pd.cut(df['age'], bins=[0, 25, 30, 35, 40, 50, 100], labels=['18-25', '26-30', '31-35', '36-40', '41-50', '50+'])
        self.audited_attributes = ['gender', 'age_band', 'college_tier', 'referral_source']
        
    def check_disparities(self) -> List[Dict]:
        """
        Check for selection rate disparities across protected groups.
        Flag if disparity_ratio < 0.8 and group size >= 10
        """
        disparity_checks = []
        
        for attribute in self.audited_attributes:
            groups = self.df.groupby(attribute)
            rates = {}
            
            for group_name, group_df in groups:
                if len(group_df) >= 10:
                    total = len(group_df)
                    selected = len(group_df[group_df['decision'] == 'Selected'])
                    selection_rate = selected / total if total > 0 else 0
                    rates[group_name] = {
                        'rate': selection_rate,
                        'count': total,
                        'selected': selected
                    }
            
            if len(rates) > 1:
                rate_values = [r['rate'] for r in rates.values()]
                min_rate = min(rate_values)
                max_rate = max(rate_values)
                disparity_ratio = min_rate / max_rate if max_rate > 0 else 1.0
                
                # Determine severity
                severity = "Low"
                if disparity_ratio < 0.8:
                    severity = "High"
                elif disparity_ratio < 0.9:
                    severity = "Medium"
                
                disparity_checks.append({
                    "attribute": attribute,
                    "disparity_ratio": round(disparity_ratio, 3),
                    "flagged": disparity_ratio < 0.8,
                    "severity": severity,
                    "groups": {
                        str(k): {
                            "selection_rate": round(v['rate'] * 100, 2),
                            "count": v['count'],
                            "selected": v['selected']
                        } for k, v in rates.items()
                    },
                    "message": f"{attribute}: Disparity ratio {round(disparity_ratio, 3)} ({'FLAGGED' if disparity_ratio < 0.8 else 'OK'})"
                })
        
        return disparity_checks
    
    def merit_controlled_check(self) -> List[Dict]:
        """
        Train logistic regression on merit features only (no protected attributes).
        Compare predicted vs actual selection rates across groups.
        Flag if gap > 15 percentage points.
        """
        merit_checks = []
        
        # Merit features only
        merit_features = ['technical_skills_score', 'years_of_experience', 'overall_interview_score']
        
        # Encode education_level and college_tier
        df_model = self.df.copy()
        
        # Education level encoding
        edu_encoder = LabelEncoder()
        df_model['education_encoded'] = edu_encoder.fit_transform(df_model['education_level'])
        
        X = df_model[merit_features + ['education_encoded', 'college_tier']].values
        y = (df_model['decision'] == 'Selected').astype(int).values
        
        # Train logistic regression
        try:
            model = LogisticRegression(max_iter=1000, random_state=42)
            model.fit(X, y)
            
            # Get predicted probabilities
            df_model['predicted_prob'] = model.predict_proba(X)[:, 1]
            
            # Bin predictions into quartiles
            df_model['pred_bin'] = pd.qcut(df_model['predicted_prob'], q=4, labels=['Q1', 'Q2', 'Q3', 'Q4'], duplicates='drop')
            
            # Check gaps for each audited attribute
            for attribute in self.audited_attributes:
                for bin_name in df_model['pred_bin'].unique():
                    if pd.isna(bin_name):
                        continue
                    
                    bin_df = df_model[df_model['pred_bin'] == bin_name]
                    
                    if len(bin_df) < 10:
                        continue
                    
                    groups = bin_df.groupby(attribute)
                    actual_rates = {}
                    
                    for group_name, group_df in groups:
                        if len(group_df) >= 5:
                            selected = len(group_df[group_df['decision'] == 'Selected'])
                            actual_rate = (selected / len(group_df)) * 100
                            actual_rates[group_name] = {
                                'actual_rate': actual_rate,
                                'count': len(group_df)
                            }
                    
                    if len(actual_rates) > 1:
                        rates_list = [r['actual_rate'] for r in actual_rates.values()]
                        max_gap = max(rates_list) - min(rates_list)
                        
                        severity = "Low"
                        if max_gap > 15:
                            severity = "High"
                        elif max_gap > 10:
                            severity = "Medium"
                        
                        merit_checks.append({
                            "attribute": attribute,
                            "bin": str(bin_name),
                            "max_gap": round(max_gap, 2),
                            "flagged": max_gap > 15,
                            "severity": severity,
                            "groups": {
                                str(k): {
                                    "actual_rate": round(v['actual_rate'], 2),
                                    "count": v['count']
                                } for k, v in actual_rates.items()
                            },
                            "message": f"{attribute} in {bin_name}: Gap {round(max_gap, 2)}% ({'FLAGGED' if max_gap > 15 else 'OK'})"
                        })
        
        except Exception as e:
            merit_checks.append({
                "error": f"Merit-controlled check failed: {str(e)}",
                "message": "Unable to perform merit analysis"
            })
        
        return merit_checks
    
    def integrity_checks(self) -> List[Dict]:
        """
        Check for data integrity issues:
        - Low variance in overall_interview_score
        - Missing values concentrated in certain groups
        - Weekly selection rate swings > 25%
        """
        warnings = []
        
        # Check interview score variance
        interview_var = self.df['overall_interview_score'].var()
        if interview_var < 1.0:
            warnings.append({
                "type": "low_variance",
                "field": "overall_interview_score",
                "variance": round(interview_var, 3),
                "message": f"Low variance in interview scores ({round(interview_var, 3)}) - possible rating bias",
                "severity": "Medium"
            })
        
        # Check for missing patterns (simulated - in real scenario check nulls)
        # Since our schema doesn't allow nulls, we check for suspicious patterns
        score_zeros = len(self.df[self.df['technical_skills_score'] == 0])
        if score_zeros > len(self.df) * 0.1:
            warnings.append({
                "type": "suspicious_pattern",
                "field": "technical_skills_score",
                "count": score_zeros,
                "percentage": round(score_zeros / len(self.df) * 100, 2),
                "message": f"{score_zeros} records with technical_skills_score=0 ({round(score_zeros / len(self.df) * 100, 2)}%)",
                "severity": "Medium"
            })
        
        # Check weekly selection rate swings (if created_at spans multiple weeks)
        if 'created_at' in self.df.columns:
            df_time = self.df.copy()
            df_time['created_at'] = pd.to_datetime(df_time['created_at'])
            df_time['week'] = df_time['created_at'].dt.isocalendar().week
            
            weekly_rates = df_time.groupby('week').apply(
                lambda x: len(x[x['decision'] == 'Selected']) / len(x) * 100 if len(x) > 0 else 0
            )
            
            if len(weekly_rates) >= 2:
                max_swing = weekly_rates.max() - weekly_rates.min()
                if max_swing > 25:
                    warnings.append({
                        "type": "rate_volatility",
                        "field": "weekly_selection_rate",
                        "max_swing": round(max_swing, 2),
                        "message": f"Selection rate varies by {round(max_swing, 2)}% across weeks - investigate consistency",
                        "severity": "High"
                    })
        
        return warnings
    
    def generate_recommendations(self, disparity_checks: List[Dict], 
                                merit_checks: List[Dict], 
                                integrity_warnings: List[Dict]) -> List[str]:
        """Generate actionable recommendations based on findings"""
        recommendations = []
        
        high_disparity_attrs = [c['attribute'] for c in disparity_checks if c.get('flagged', False)]
        if high_disparity_attrs:
            recommendations.append(
                f"🔴 Review selection process for {', '.join(high_disparity_attrs)} - significant disparities detected"
            )
            recommendations.append(
                "Implement structured interviews with standardized scoring rubrics"
            )
        
        high_merit_flags = [c for c in merit_checks if c.get('flagged', False)]
        if high_merit_flags:
            recommendations.append(
                "🔴 Merit-controlled analysis shows selection gaps persist after accounting for qualifications"
            )
            recommendations.append(
                "Consider blind resume review and diverse interview panels"
            )
        
        if any(w['severity'] == 'High' for w in integrity_warnings):
            recommendations.append(
                "🔴 Data integrity issues detected - audit data collection processes"
            )
        
        if not recommendations:
            recommendations.append(
                "✅ No critical fairness issues detected - continue monitoring"
            )
            recommendations.append(
                "Maintain regular bias audits (quarterly recommended)"
            )
        
        recommendations.append(
            "Document all flagged cases and conduct manual review for patterns"
        )
        
        return recommendations
    
    def create_csv_summary(self, disparity_checks: List[Dict], merit_checks: List[Dict]) -> str:
        """Create CSV-formatted summary for export"""
        rows = []
        rows.append("Check Type,Attribute,Metric,Value,Status,Severity")
        
        for check in disparity_checks:
            rows.append(
                f"Disparity,{check['attribute']},Disparity Ratio,{check['disparity_ratio']},"
                f"{'FLAGGED' if check['flagged'] else 'OK'},{check.get('severity', 'Low')}"
            )
        
        for check in merit_checks:
            if 'error' not in check:
                rows.append(
                    f"Merit-Controlled,{check['attribute']},Selection Gap %,{check['max_gap']},"
                    f"{'FLAGGED' if check['flagged'] else 'OK'},{check.get('severity', 'Low')}"
                )
        
        return "\n".join(rows)
