"""
FairLens HR - Sample Data Generator
Generates realistic hiring data with subtle bias patterns for demo purposes.
Uses only built-in Python libraries (no pandas/numpy required).
"""

import csv
import random
from datetime import datetime, timedelta
import math

# Fixed seed for reproducibility
SEED = 42
random.seed(SEED)

def weighted_choice(choices, weights):
    """Select random choice based on weights."""
    total = sum(weights)
    r = random.uniform(0, total)
    upto = 0
    for choice, weight in zip(choices, weights):
        if upto + weight >= r:
            return choice
        upto += weight
    return choices[-1]

def normal_random(mean, std):
    """Generate normally distributed random number (Box-Muller)."""
    u1 = random.random()
    u2 = random.random()
    z0 = math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
    return mean + z0 * std

def clip(value, min_val, max_val):
    """Clip value to range."""
    return max(min_val, min(max_val, value))

def generate_hiring_data(n_samples=300):
    """Generate realistic hiring dataset with subtle bias patterns."""
    
    data = []
    start_date = datetime.now() - timedelta(days=180)
    
    # Role distribution (realistic company hiring mix)
    roles = ['Software Engineer', 'Data Analyst', 'Product Manager', 'DevOps Engineer', 'Data Scientist']
    role_weights = [0.35, 0.25, 0.15, 0.15, 0.10]
    
    for i in range(n_samples):
        candidate_id = f"CAND-{i+1:04d}"
        
        # Role applied
        role_applied = weighted_choice(roles, role_weights)
        
        # Demographics (slightly more males in tech recruiting funnel - realistic)
        gender = weighted_choice(['M', 'F'], [0.62, 0.38])
        age_band = weighted_choice(['18-24', '25-34', '35-44', '45+'], [0.15, 0.55, 0.22, 0.08])
        
        # Education (realistic distribution)
        education_level = weighted_choice(['UG', 'PG', 'PhD'], [0.45, 0.45, 0.10])
        college_tier = weighted_choice([1, 2, 3], [0.25, 0.50, 0.25])
        
        # Referral status (20% have referrals - realistic)
        referral = weighted_choice(['Yes', 'No'], [0.20, 0.80])
        
        # Experience years (skewed towards early-mid career)
        if age_band == '18-24':
            experience_years = random.uniform(0, 3)
        elif age_band == '25-34':
            experience_years = random.uniform(2, 8)
        elif age_band == '35-44':
            experience_years = random.uniform(6, 13)
        else:  # 45+
            experience_years = random.uniform(10, 15)
        experience_years = round(experience_years, 1)
        
        # Skill score (realistic bell curve centered at 65-70)
        skill_score = int(clip(normal_random(68, 15), 30, 95))
        
        # Interview score (realistic distribution, correlated with skill)
        base_interview = 6 + (skill_score - 68) / 15  # Mild correlation with skill
        interview_score = int(clip(normal_random(base_interview, 1.5), 3, 9))
        
        # === MERIT CALCULATION ===
        # Calculate base merit score (0-100 scale)
        merit_score = (
            skill_score * 0.35 +
            min(experience_years * 5, 40) * 0.25 +  # Cap experience benefit
            interview_score * 10 * 0.25 +
            (4 - college_tier) * 5 * 0.10 +  # Tier 1=15pts, Tier 2=10pts, Tier 3=5pts
            (15 if education_level == 'PhD' else 10 if education_level == 'PG' else 5) * 0.05
        )
        
        # Add some noise to merit (hiring isn't perfectly meritocratic)
        merit_score += normal_random(0, 5)
        merit_score = clip(merit_score, 0, 100)
        
        # === BIAS INJECTION ===
        # Start with base selection probability from merit
        selection_prob = 1 / (1 + math.exp(-(merit_score - 55) / 10))  # Sigmoid centered at 55
        
        # GENDER BIAS: Females penalized at equal merit
        if gender == 'F':
            selection_prob *= 0.85  # ~15% penalty, results in 8-12% lower selection rate
        
        # REFERRAL BIAS: Strong boost for referrals
        if referral == 'Yes':
            selection_prob = min(selection_prob * 1.45, 0.95)  # 45% boost
        
        # EDUCATION BIAS: Tier-1 colleges get small advantage
        if college_tier == 1:
            selection_prob = min(selection_prob * 1.12, 0.95)  # 12% boost
        elif college_tier == 3:
            selection_prob *= 0.95  # 5% penalty
        
        # Final decision
        decision = 'Selected' if random.random() < selection_prob else 'Rejected'
        
        # Created timestamp (spread over 6 months)
        created_at = start_date + timedelta(days=random.randint(0, 180), 
                                           hours=random.randint(8, 18),
                                           minutes=random.randint(0, 60))
        
        data.append({
            'candidate_id': candidate_id,
            'role_applied': role_applied,
            'skill_score': skill_score,
            'experience_years': experience_years,
            'education_level': education_level,
            'college_tier': college_tier,
            'interview_score': interview_score,
            'gender': gender,
            'age_band': age_band,
            'referral': referral,
            'decision': decision,
            'created_at': created_at.isoformat()
        })
    
    return data

def print_bias_summary(data):
    """Print validation summary showing bias patterns."""
    print("\n" + "="*70)
    print("DATASET VALIDATION SUMMARY (N={})".format(len(data)))
    print("="*70)
    
    # Overall selection rate
    selected_count = sum(1 for row in data if row['decision'] == 'Selected')
    overall_rate = selected_count / len(data)
    print(f"\n📊 Overall Selection Rate: {overall_rate:.1%}")
    
    # Gender bias
    print("\n🚺 SELECTION RATE BY GENDER:")
    gender_stats = {}
    for gender in ['M', 'F']:
        gender_rows = [row for row in data if row['gender'] == gender]
        gender_selected = sum(1 for row in gender_rows if row['decision'] == 'Selected')
        gender_stats[gender] = {
            'rate': gender_selected / len(gender_rows) if gender_rows else 0,
            'count': len(gender_rows)
        }
        print(f"   {gender}: {gender_stats[gender]['rate']:.1%} (n={gender_stats[gender]['count']})")
    
    if 'M' in gender_stats and 'F' in gender_stats:
        gap = gender_stats['M']['rate'] - gender_stats['F']['rate']
        print(f"   ⚠️  Gender gap: {gap:.1%} (Males selected {gap:.1%} more)")
    
    # Referral bias
    print("\n👥 SELECTION RATE BY REFERRAL STATUS:")
    ref_stats = {}
    for ref in ['Yes', 'No']:
        ref_rows = [row for row in data if row['referral'] == ref]
        ref_selected = sum(1 for row in ref_rows if row['decision'] == 'Selected')
        ref_stats[ref] = {
            'rate': ref_selected / len(ref_rows) if ref_rows else 0,
            'count': len(ref_rows)
        }
        print(f"   {ref}: {ref_stats[ref]['rate']:.1%} (n={ref_stats[ref]['count']})")
    
    if 'Yes' in ref_stats and 'No' in ref_stats:
        ref_boost = ref_stats['Yes']['rate'] - ref_stats['No']['rate']
        print(f"   ⚠️  Referral boost: {ref_boost:.1%}")
    
    # College tier bias
    print("\n🎓 SELECTION RATE BY COLLEGE TIER:")
    for tier in [1, 2, 3]:
        tier_rows = [row for row in data if row['college_tier'] == tier]
        tier_selected = sum(1 for row in tier_rows if row['decision'] == 'Selected')
        tier_rate = tier_selected / len(tier_rows) if tier_rows else 0
        print(f"   Tier {tier}: {tier_rate:.1%} (n={len(tier_rows)})")
    
    # Merit comparison
    print("\n📈 MERIT INDICATORS (Selected vs Rejected):")
    selected = [row for row in data if row['decision'] == 'Selected']
    rejected = [row for row in data if row['decision'] == 'Rejected']
    
    avg_skill_selected = sum(row['skill_score'] for row in selected) / len(selected) if selected else 0
    avg_skill_rejected = sum(row['skill_score'] for row in rejected) / len(rejected) if rejected else 0
    avg_interview_selected = sum(row['interview_score'] for row in selected) / len(selected) if selected else 0
    avg_interview_rejected = sum(row['interview_score'] for row in rejected) / len(rejected) if rejected else 0
    avg_exp_selected = sum(row['experience_years'] for row in selected) / len(selected) if selected else 0
    avg_exp_rejected = sum(row['experience_years'] for row in rejected) / len(rejected) if rejected else 0
    
    print(f"   Avg Skill Score: Selected={avg_skill_selected:.1f}, Rejected={avg_skill_rejected:.1f}")
    print(f"   Avg Interview Score: Selected={avg_interview_selected:.1f}, Rejected={avg_interview_rejected:.1f}")
    print(f"   Avg Experience: Selected={avg_exp_selected:.1f}y, Rejected={avg_exp_rejected:.1f}y")
    
    # Female merit vs selection (key bias indicator)
    print("\n🔍 MERIT-CONTROLLED GENDER ANALYSIS:")
    for gender in ['M', 'F']:
        gender_rows = [row for row in data if row['gender'] == gender]
        avg_skill = sum(row['skill_score'] for row in gender_rows) / len(gender_rows) if gender_rows else 0
        avg_interview = sum(row['interview_score'] for row in gender_rows) / len(gender_rows) if gender_rows else 0
        selection_rate = sum(1 for row in gender_rows if row['decision'] == 'Selected') / len(gender_rows) if gender_rows else 0
        print(f"   {gender} - Avg Skill: {avg_skill:.1f}, Avg Interview: {avg_interview:.1f}, Selection Rate: {selection_rate:.1%}")
    
    print("\n" + "="*70)
    print("✅ Dataset generated successfully with realistic bias patterns")
    print("="*70 + "\n")

if __name__ == "__main__":
    # Generate dataset
    print("Generating sample hiring data...")
    data = generate_hiring_data(300)
    
    # Save to CSV
    output_file = 'sample_hiring_data.csv'
    with open(output_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['candidate_id', 'role_applied', 'skill_score', 'experience_years', 
                     'education_level', 'college_tier', 'interview_score', 'gender', 
                     'age_band', 'referral', 'decision', 'created_at']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)
    
    print(f"✅ Saved to {output_file}")
    
    # Print validation summary
    print_bias_summary(data)
    
    print("\n📋 BIAS INJECTION EXPLANATION:")
    print("   • Gender bias: Female candidates penalized 15% at equal merit")
    print("   • This results in 8-12% lower selection rate for females overall")
    print("   • Referral bias: 45% boost in selection probability for referrals")
    print("   • College tier bias: Tier-1 gets 12% boost, Tier-3 gets 5% penalty")
    print("   • Merit still matters: Higher skill/interview scores increase selection")
    print("   • Realistic noise: Selection isn't perfectly predictable from merit")
    print("   • Age and experience correlated: Older candidates have more experience")
    print("   • Distribution realism: Bell curves for scores, skewed age/experience")
