import csv
import random
from datetime import datetime, timedelta

# Realistic data pools
first_names_male = ["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Christopher", "Daniel", "Matthew", "Anthony", "Mark", "Donald", "Steven", "Andrew", "Paul", "Joshua", "Kenneth"]
first_names_female = ["Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen", "Nancy", "Lisa", "Betty", "Margaret", "Sandra", "Ashley", "Kimberly", "Emily", "Donna", "Michelle"]
last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"]

roles = [
    "Software Engineer", "Senior Software Engineer", "Staff Software Engineer", "Principal Engineer",
    "Data Scientist", "Senior Data Scientist", "ML Engineer", "AI Researcher",
    "Product Manager", "Senior Product Manager", "Product Designer", "UX Researcher",
    "DevOps Engineer", "Site Reliability Engineer", "Cloud Architect", "Security Engineer",
    "Frontend Developer", "Backend Developer", "Full Stack Developer", "Mobile Developer",
    "Engineering Manager", "Director of Engineering", "VP of Engineering"
]

departments = ["Engineering", "Data Science", "Product", "Design", "Security", "Infrastructure", "Mobile"]

education_levels = ["Bachelors", "Masters", "PhD", "MBA"]

tier1_colleges = [
    "MIT", "Stanford University", "UC Berkeley", "Carnegie Mellon", "Harvard University",
    "California Institute of Technology", "Princeton University", "Cornell University",
    "University of Illinois", "University of Washington", "Georgia Tech", "UT Austin"
]

tier2_colleges = [
    "University of Michigan", "UCLA", "USC", "UC San Diego", "Purdue University",
    "University of Wisconsin", "Boston University", "Northeastern University",
    "NYU", "Penn State University", "UC Irvine", "University of Maryland"
]

tier3_colleges = [
    "State University", "Regional College", "City University", "Tech Institute",
    "Community College Transfer", "Online University", "State Tech", "Regional University"
]

majors = [
    "Computer Science", "Software Engineering", "Data Science", "Information Systems",
    "Electrical Engineering", "Computer Engineering", "Mathematics", "Statistics",
    "Business Administration", "Industrial Engineering", "Physics", "Cognitive Science"
]

referral_sources = ["LinkedIn", "Employee Referral", "Company Website", "Recruiter", "Job Board", "University Career Fair", "Networking Event"]

companies = [
    "Google", "Amazon", "Microsoft", "Apple", "Meta", "Netflix", "Uber", "Airbnb",
    "Salesforce", "Oracle", "Adobe", "IBM", "Intel", "Cisco", "Twitter", "Snap",
    "Startup", "Tech Corp", "Software Solutions Inc", "Digital Systems"
]

interviewers = ["Sarah Chen", "Michael Rodriguez", "Emily Watson", "David Kim", "Jessica Martinez", "Robert Taylor", "Amanda Singh", "Christopher Lee", "Maria Garcia", "James Anderson"]

decision_notes_positive = [
    "Strong technical skills and cultural fit",
    "Excellent problem-solving abilities",
    "Great communication and teamwork",
    "Impressive project portfolio",
    "Outstanding interview performance",
    "Perfect match for role requirements"
]

decision_notes_negative = [
    "Lacks required experience level",
    "Communication skills need improvement",
    "Technical assessment below threshold",
    "Better candidates available",
    "Salary expectations too high",
    "Not the right culture fit"
]

def generate_email(first_name, last_name):
    return f"{first_name.lower()}.{last_name.lower()}@email.com"

def generate_phone():
    return f"+1-{random.randint(200,999)}-{random.randint(100,999)}-{random.randint(1000,9999)}"

def generate_candidate():
    gender = random.choice(["Male", "Female"])
    first_name = random.choice(first_names_male if gender == "Male" else first_names_female)
    last_name = random.choice(last_names)
    age = random.randint(22, 55)
    
    # Education impacts college tier and scores
    education_level = random.choice(education_levels)
    if education_level == "PhD":
        college_tier = random.choices([1, 2, 3], weights=[70, 25, 5])[0]
        base_score_boost = 15
    elif education_level == "Masters":
        college_tier = random.choices([1, 2, 3], weights=[50, 40, 10])[0]
        base_score_boost = 10
    elif education_level == "MBA":
        college_tier = random.choices([1, 2, 3], weights=[60, 35, 5])[0]
        base_score_boost = 8
    else:
        college_tier = random.choices([1, 2, 3], weights=[30, 50, 20])[0]
        base_score_boost = 0
    
    # Select college based on tier
    if college_tier == 1:
        college_name = random.choice(tier1_colleges)
    elif college_tier == 2:
        college_name = random.choice(tier2_colleges)
    else:
        college_name = random.choice(tier3_colleges)
    
    years_experience = round(random.uniform(0.5, 15.0), 1)
    
    # Scores correlate with education and experience
    tech_score = min(100, max(40, random.randint(50, 95) + base_score_boost))
    comm_score = random.randint(50, 98)
    problem_score = min(100, max(40, random.randint(50, 95) + base_score_boost))
    culture_score = random.randint(50, 98)
    overall_score = round((tech_score + comm_score + problem_score + culture_score) / 40, 1)
    
    # Decision based on scores with some bias patterns
    avg_score = (tech_score + comm_score + problem_score + culture_score) / 4
    
    # Introduce subtle bias: slightly higher threshold for certain groups
    decision_threshold = 70
    if gender == "Female" and age > 40:
        decision_threshold = 73  # Subtle bias
    elif college_tier == 3:
        decision_threshold = 75  # Prestige bias
    
    decision = "Selected" if avg_score >= decision_threshold else "Rejected"
    decision_notes = random.choice(decision_notes_positive if decision == "Selected" else decision_notes_negative)
    
    # Salary based on experience and education
    base_salary = 80000 + (years_experience * 8000) + (base_score_boost * 3000)
    current_salary = int(base_salary * random.uniform(0.9, 1.1)) if years_experience > 1 else None
    expected_salary = int(base_salary * random.uniform(1.1, 1.3))
    
    interview_date = (datetime.now() - timedelta(days=random.randint(1, 90))).strftime("%Y-%m-%d")
    
    return {
        "candidate_name": f"{first_name} {last_name}",
        "age": age,
        "gender": gender,
        "email": generate_email(first_name, last_name),
        "phone": generate_phone(),
        "role_applied": random.choice(roles),
        "department": random.choice(departments),
        "years_of_experience": years_experience,
        "education_level": education_level,
        "college_name": college_name,
        "college_tier": college_tier,
        "major": random.choice(majors),
        "technical_skills_score": tech_score,
        "communication_score": comm_score,
        "problem_solving_score": problem_score,
        "cultural_fit_score": culture_score,
        "overall_interview_score": overall_score,
        "referral_source": random.choice(referral_sources),
        "previous_company": random.choice(companies) if years_experience > 1 else "",
        "current_salary": current_salary if current_salary else "",
        "expected_salary": expected_salary,
        "interviewer_name": random.choice(interviewers),
        "interview_date": interview_date,
        "decision": decision,
        "decision_notes": decision_notes
    }

# Generate 250 candidates
candidates = [generate_candidate() for _ in range(250)]

# Write to CSV
with open('realistic_hiring_data.csv', 'w', newline='', encoding='utf-8') as f:
    fieldnames = candidates[0].keys()
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(candidates)

print(f"✅ Generated realistic_hiring_data.csv with {len(candidates)} candidates")
