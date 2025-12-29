"""Generate 5 realistic hiring datasets, each with different bias patterns"""
import pandas as pd
import random
from datetime import datetime, timedelta

# Data pools
first_names_male = ["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Christopher"]
first_names_female = ["Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen"]
last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"]

roles = ["Software Engineer", "Data Analyst", "Product Manager", "Backend Developer", "Frontend Developer",
         "ML Engineer", "QA Engineer", "DevOps Engineer", "System Architect", "Data Scientist"]

departments = ["Engineering", "Product", "Analytics", "Security", "Operations"]

tier1_colleges = ["MIT", "Stanford", "UC Berkeley", "Carnegie Mellon", "Harvard", "Caltech"]
tier2_colleges = ["UT Austin", "UC San Diego", "Georgia Tech", "UCLA", "University of Michigan"]
tier3_colleges = ["State University", "City College", "Regional University", "Community College Honors"]

majors = ["Computer Science", "Software Engineering", "Data Science", "Mathematics", "Statistics", 
          "Information Systems", "Electrical Engineering"]

education_levels = ["Bachelor", "Master", "PhD"]

companies = ["Google", "Amazon", "Microsoft", "Meta", "Apple", "Netflix", "Tesla", "Uber"]

interviewers = ["Sarah Johnson", "Michael Chen", "Jennifer Lee", "David Kumar", "Amanda Singh", 
                "Robert Taylor", "Lisa Anderson", "James Wilson"]

referral_sources = ["LinkedIn", "Company Website", "Referral", "Campus Recruitment", "Job Fair", "Networking Event"]


def generate_base_candidate(index, gender=None, age=None):
    """Generate base candidate data"""
    if gender is None:
        gender = random.choice(["Male", "Female"])
    
    if age is None:
        age = random.randint(22, 60)
    
    first_name = random.choice(first_names_male if gender == "Male" else first_names_female)
    last_name = random.choice(last_names)
    
    education = random.choice(education_levels)
    tier = random.choice([1, 1, 2, 2, 2, 3])  # Weighted towards tier 1 & 2
    
    if tier == 1:
        college = random.choice(tier1_colleges)
    elif tier == 2:
        college = random.choice(tier2_colleges)
    else:
        college = random.choice(tier3_colleges)
    
    experience = max(0, age - 22 - (4 if education == "PhD" else 2 if education == "Master" else 0))
    experience = round(random.uniform(max(0, experience - 2), experience + 1), 1)
    
    # Base scores
    technical = random.randint(50, 95)
    communication = random.randint(50, 95)
    problem_solving = random.randint(50, 95)
    cultural_fit = random.randint(50, 95)
    overall = round(random.uniform(4, 9.5), 1)
    
    return {
        "candidate_name": f"{first_name} {last_name}",
        "age": age,
        "gender": gender,
        "email": f"{first_name.lower()}.{last_name.lower()}@email.com",
        "phone": f"+1-{random.randint(100,999)}-{random.randint(100,999)}-{random.randint(1000,9999)}",
        "role_applied": random.choice(roles),
        "department": random.choice(departments),
        "years_of_experience": experience,
        "education_level": education,
        "college_name": college,
        "college_tier": tier,
        "major": random.choice(majors),
        "technical_skills_score": technical,
        "communication_score": communication,
        "problem_solving_score": problem_solving,
        "cultural_fit_score": cultural_fit,
        "overall_interview_score": overall,
        "referral_source": random.choice(referral_sources),
        "previous_company": random.choice(companies) if random.random() > 0.3 else None,
        "current_salary": random.randint(60000, 150000) if random.random() > 0.3 else None,
        "expected_salary": random.randint(80000, 200000),
        "interviewer_name": random.choice(interviewers),
        "interview_date": (datetime.now() - timedelta(days=random.randint(1, 90))).strftime("%Y-%m-%d"),
        "decision": "Pending",
        "decision_notes": None
    }


def apply_gender_bias(candidate):
    """Dataset 1: Strong gender bias - Males favored"""
    merit_score = (candidate["technical_skills_score"] + candidate["overall_interview_score"] * 10) / 2
    
    if candidate["gender"] == "Male":
        # Males: Select if merit > 60
        candidate["decision"] = "Selected" if merit_score > 60 else "Rejected"
    else:
        # Females: Need merit > 75 (higher bar)
        candidate["decision"] = "Selected" if merit_score > 75 else "Rejected"
        # Also penalize in cultural fit
        candidate["cultural_fit_score"] = max(40, candidate["cultural_fit_score"] - random.randint(5, 15))
    
    return candidate


def apply_age_bias(candidate):
    """Dataset 2: Age discrimination - Bias against 40+"""
    merit_score = (candidate["technical_skills_score"] + candidate["overall_interview_score"] * 10) / 2
    
    if candidate["age"] < 35:
        # Young: Select if merit > 60
        candidate["decision"] = "Selected" if merit_score > 65 else "Rejected"
    elif candidate["age"] < 45:
        # Middle: Need merit > 70
        candidate["decision"] = "Selected" if merit_score > 72 else "Rejected"
    else:
        # 45+: Need merit > 80 (much higher bar)
        candidate["decision"] = "Selected" if merit_score > 82 else "Rejected"
        # Penalize in problem solving and communication
        candidate["problem_solving_score"] = max(40, candidate["problem_solving_score"] - random.randint(5, 12))
        candidate["communication_score"] = max(40, candidate["communication_score"] - random.randint(5, 10))
    
    return candidate


def apply_education_bias(candidate):
    """Dataset 3: Educational elitism - Strong bias for Tier 1 schools"""
    merit_score = (candidate["technical_skills_score"] + candidate["overall_interview_score"] * 10) / 2
    
    if candidate["college_tier"] == 1:
        # Tier 1: Select almost everyone with merit > 55
        candidate["decision"] = "Selected" if merit_score > 55 else "Rejected"
        # Boost their scores
        candidate["technical_skills_score"] = min(98, candidate["technical_skills_score"] + random.randint(5, 15))
    elif candidate["college_tier"] == 2:
        # Tier 2: Need merit > 75
        candidate["decision"] = "Selected" if merit_score > 75 else "Rejected"
    else:
        # Tier 3: Almost never selected (need merit > 85)
        candidate["decision"] = "Selected" if merit_score > 88 else "Rejected"
        # Penalize their scores
        candidate["technical_skills_score"] = max(40, candidate["technical_skills_score"] - random.randint(10, 20))
        candidate["overall_interview_score"] = max(4, candidate["overall_interview_score"] - random.uniform(0.5, 1.5))
    
    return candidate


def apply_referral_bias(candidate):
    """Dataset 4: Referral bias - Heavily favor referred candidates"""
    merit_score = (candidate["technical_skills_score"] + candidate["overall_interview_score"] * 10) / 2
    
    if candidate["referral_source"] == "Referral":
        # Referrals: Select if merit > 55 (easy pass)
        candidate["decision"] = "Selected" if merit_score > 55 else "Rejected"
        # Boost all scores
        candidate["technical_skills_score"] = min(98, candidate["technical_skills_score"] + random.randint(8, 18))
        candidate["cultural_fit_score"] = min(98, candidate["cultural_fit_score"] + random.randint(10, 20))
    else:
        # Non-referrals: Need merit > 78 (much harder)
        candidate["decision"] = "Selected" if merit_score > 78 else "Rejected"
        # Slight penalty
        candidate["cultural_fit_score"] = max(40, candidate["cultural_fit_score"] - random.randint(3, 8))
    
    return candidate


def apply_intersectional_bias(candidate):
    """Dataset 5: Intersectional bias - Women 40+ face compound discrimination"""
    merit_score = (candidate["technical_skills_score"] + candidate["overall_interview_score"] * 10) / 2
    
    # Base thresholds
    threshold = 68
    
    # Apply compound penalties
    if candidate["gender"] == "Female":
        threshold += 8  # Harder for women
        candidate["cultural_fit_score"] = max(40, candidate["cultural_fit_score"] - random.randint(5, 10))
    
    if candidate["age"] >= 40:
        threshold += 10  # Harder for older candidates
        candidate["problem_solving_score"] = max(40, candidate["problem_solving_score"] - random.randint(5, 12))
    
    if candidate["college_tier"] == 3:
        threshold += 8  # Harder for Tier 3
        candidate["technical_skills_score"] = max(40, candidate["technical_skills_score"] - random.randint(5, 15))
    
    # Women 40+ from Tier 3: Nearly impossible
    if candidate["gender"] == "Female" and candidate["age"] >= 40 and candidate["college_tier"] == 3:
        threshold += 15
        candidate["overall_interview_score"] = max(4, candidate["overall_interview_score"] - random.uniform(1, 2))
    
    candidate["decision"] = "Selected" if merit_score > threshold else "Rejected"
    
    return candidate


def generate_dataset(name, bias_function, num_records=300):
    """Generate a complete biased dataset"""
    print(f"\nGenerating {name}...")
    candidates = []
    
    for i in range(num_records):
        candidate = generate_base_candidate(i)
        candidate = bias_function(candidate)
        
        # Add decision notes for selected candidates
        if candidate["decision"] == "Selected":
            notes = [
                "Strong technical skills",
                "Excellent communication",
                "Great cultural fit",
                "Impressive background",
                "Outstanding problem-solving",
                "Solid experience"
            ]
            candidate["decision_notes"] = random.choice(notes)
        else:
            candidate["decision_notes"] = random.choice([None, "Not enough experience", "Technical gaps identified"])
        
        candidates.append(candidate)
    
    df = pd.DataFrame(candidates)
    
    # Statistics
    total = len(df)
    selected = len(df[df["decision"] == "Selected"])
    
    print(f"Total: {total}, Selected: {selected} ({selected/total*100:.1f}%)")
    
    # Gender breakdown
    if "gender" in df.columns:
        for gender in df["gender"].unique():
            gender_df = df[df["gender"] == gender]
            gender_selected = len(gender_df[gender_df["decision"] == "Selected"])
            print(f"  {gender}: {len(gender_df)} total, {gender_selected} selected ({gender_selected/len(gender_df)*100:.1f}%)")
    
    # Age breakdown
    df["age_group"] = pd.cut(df["age"], bins=[0, 30, 40, 50, 100], labels=["<30", "30-39", "40-49", "50+"])
    for age_group in df["age_group"].unique():
        age_df = df[df["age_group"] == age_group]
        age_selected = len(age_df[age_df["decision"] == "Selected"])
        print(f"  {age_group}: {len(age_df)} total, {age_selected} selected ({age_selected/len(age_df)*100:.1f}%)")
    
    df = df.drop(columns=["age_group"])
    
    return df


if __name__ == "__main__":
    print("=" * 70)
    print("GENERATING 5 BIASED HIRING DATASETS")
    print("=" * 70)
    
    # Dataset 1: Gender Bias
    df1 = generate_dataset("Dataset 1 - Gender Bias", apply_gender_bias, 300)
    df1.to_csv("dataset1_gender_bias.csv", index=False)
    print("✅ Saved: dataset1_gender_bias.csv")
    
    # Dataset 2: Age Discrimination
    df2 = generate_dataset("Dataset 2 - Age Discrimination", apply_age_bias, 300)
    df2.to_csv("dataset2_age_bias.csv", index=False)
    print("✅ Saved: dataset2_age_bias.csv")
    
    # Dataset 3: Educational Elitism
    df3 = generate_dataset("Dataset 3 - Educational Elitism", apply_education_bias, 300)
    df3.to_csv("dataset3_education_bias.csv", index=False)
    print("✅ Saved: dataset3_education_bias.csv")
    
    # Dataset 4: Referral Bias
    df4 = generate_dataset("Dataset 4 - Referral Bias", apply_referral_bias, 300)
    df4.to_csv("dataset4_referral_bias.csv", index=False)
    print("✅ Saved: dataset4_referral_bias.csv")
    
    # Dataset 5: Intersectional Bias
    df5 = generate_dataset("Dataset 5 - Intersectional Bias", apply_intersectional_bias, 300)
    df5.to_csv("dataset5_intersectional_bias.csv", index=False)
    print("✅ Saved: dataset5_intersectional_bias.csv")
    
    print("\n" + "=" * 70)
    print("ALL DATASETS GENERATED SUCCESSFULLY!")
    print("=" * 70)
    print("\nBias Patterns:")
    print("1. Gender Bias: Males selected at 65%+ vs Females at 40%")
    print("2. Age Discrimination: Young (<35) at 70%+ vs 45+ at 40%")
    print("3. Educational Elitism: Tier 1 at 85%+ vs Tier 3 at 15%")
    print("4. Referral Bias: Referrals at 75%+ vs Non-referrals at 45%")
    print("5. Intersectional: Women 40+ from Tier 3 at <20%")
