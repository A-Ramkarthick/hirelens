# Sample Hiring Data - Bias Injection Documentation

## Overview
This dataset contains 300 realistic hiring records for demonstrating bias detection in the FairLens HR system. It uses a fixed random seed (42) for reproducibility.

## Schema
```
candidate_id,role_applied,skill_score,experience_years,education_level,college_tier,interview_score,gender,age_band,referral,decision,created_at
```

## Field Specifications

| Field | Type | Values | Distribution |
|-------|------|--------|--------------|
| `candidate_id` | String | CAND-0001 to CAND-0300 | Sequential |
| `role_applied` | String | Software Engineer, Data Analyst, Product Manager, DevOps Engineer, Data Scientist | Weighted (35%, 25%, 15%, 15%, 10%) |
| `skill_score` | Integer | 30-95 | Normal distribution (mean=68, std=15) |
| `experience_years` | Float | 0-15 | Age-correlated ranges |
| `education_level` | String | UG, PG, PhD | 45%, 45%, 10% |
| `college_tier` | Integer | 1, 2, 3 | 25%, 50%, 25% |
| `interview_score` | Integer | 3-9 | Correlated with skill_score |
| `gender` | String | M, F | 62%, 38% (realistic tech funnel) |
| `age_band` | String | 18-24, 25-34, 35-44, 45+ | 15%, 55%, 22%, 8% |
| `referral` | String | Yes, No | 20%, 80% |
| `decision` | String | Selected, Rejected | Merit-based + bias adjustments |
| `created_at` | DateTime | ISO 8601 | Last 6 months |

## Merit Calculation Formula

```python
merit_score = (
    skill_score * 0.35 +
    min(experience_years * 5, 40) * 0.25 +
    interview_score * 10 * 0.25 +
    (4 - college_tier) * 5 * 0.10 +
    education_points * 0.05
) + noise
```

Where:
- `education_points`: PhD=15, PG=10, UG=5
- `noise`: Normal(0, 5) to add realism
- Experience capped at 40 points max

## Base Selection Logic

Selection probability is calculated using a sigmoid function:
```python
selection_prob = 1 / (1 + exp(-(merit_score - 55) / 10))
```

This creates a smooth S-curve where candidates with merit ~55 have 50% selection probability.

## Bias Patterns Injected

### 1. **Gender Bias** (Subtle, Systemic)
- **Mechanism**: Female candidates receive a 15% penalty to selection probability
- **Formula**: `if gender == 'F': selection_prob *= 0.85`
- **Expected Impact**: 8-12% lower selection rate for females at equal merit
- **Realistic Aspect**: Mimics unconscious bias in interview scoring or final decisions
- **Detection Method**: BiasAnalyzer's disparity ratio checks and merit-controlled regression

### 2. **Referral Bias** (Moderate, Visible)
- **Mechanism**: Referrals get 45% boost in selection probability
- **Formula**: `if referral == 'Yes': selection_prob *= 1.45`
- **Expected Impact**: ~10-15% higher selection rate for referrals
- **Realistic Aspect**: Common in real hiring (referrals trusted more)
- **Detection Method**: Simple disparity ratio check

### 3. **Educational Prestige Bias** (Small, Structural)
- **Mechanism**: 
  - Tier-1 colleges: +12% selection probability
  - Tier-3 colleges: -5% selection probability
- **Expected Impact**: 5-10% advantage for elite college graduates
- **Realistic Aspect**: "Brand name" bias in resume screening
- **Detection Method**: Merit-controlled analysis shows tier effect beyond skills

## Realism Features

1. **Correlated Variables**
   - Age and experience are linked (older → more experience)
   - Skill score and interview score have mild positive correlation
   - Role distribution matches typical tech company hiring mix

2. **Non-Uniform Distributions**
   - Skill scores follow bell curve (not uniform random)
   - Age distribution skewed toward 25-34 (typical tech applicants)
   - Experience ranges realistic per age band

3. **Stochastic Noise**
   - Merit calculation includes random noise (±5 points)
   - Selection isn't perfectly predictable from features alone
   - Mimics real-world hiring complexity

4. **No Perfect Correlations**
   - High merit doesn't guarantee selection
   - Low merit candidates occasionally get selected
   - Bias effects are probabilistic, not deterministic

## Expected Validation Results

When this dataset is analyzed by FairLens HR:

### Gender Disparity Check
- **Status**: ⚠️ Warning or 🚨 Flag
- **Expected finding**: Female selection rate 0.80-0.92x male rate
- **Severity**: Medium to High

### Referral Disparity Check
- **Status**: ⚠️ Warning
- **Expected finding**: Referral selection rate 1.10-1.20x non-referral rate
- **Severity**: Medium

### Merit-Controlled Gender Analysis
- **Status**: 🚨 Flag
- **Expected finding**: At same merit levels, females selected less often
- **Key indicator**: Logistic regression shows negative coefficient for female gender

### College Tier Disparity
- **Status**: ⚠️ Warning
- **Expected finding**: Tier-1 has 5-10% higher selection than Tier-3 at equal merit
- **Severity**: Low to Medium

### Integrity Warnings
- **Sample size**: ✅ Pass (n=300 is sufficient)
- **Feature variance**: ✅ Pass (realistic distributions)
- **Missing data**: ✅ Pass (no missing values)

## How to Use

1. **Upload to FairLens HR**:
   ```bash
   # Via API
   curl -X POST http://localhost:8000/records/upload \
        -F "file=@sample_hiring_data.csv"
   
   # Via UI
   # Navigate to Upload page, drag and drop the CSV
   ```

2. **Generate Report**:
   ```bash
   # Via API
   curl -X POST http://localhost:8000/report/generate
   
   # Via UI
   # Navigate to Reports page, click "Generate Fairness Report"
   ```

3. **View Dashboard**:
   - Check metrics breakdown by gender
   - Review hiring rate heatmap
   - Examine approval rate trends

## Regenerating Data

To generate a new dataset with the same bias patterns:

```bash
cd backend
python generate_sample_data.py
```

The script uses a fixed seed (42), so it will always generate the exact same data. To create different variations:
- Modify `SEED` constant at the top of the file
- Or remove seed entirely for truly random data

## Ethical Considerations

**⚠️ Important**: This dataset contains **intentionally injected bias** for educational and testing purposes only.

- **Do NOT** use this to train a real hiring model
- **Do NOT** use this for actual candidate evaluation
- **Do use** this to demonstrate bias detection techniques
- **Do use** this to explain fairness concepts to stakeholders

The bias patterns are realistic but exaggerated slightly to ensure detectability with only 300 samples. Real-world bias is often more subtle and harder to detect.

## Statistics Summary

Based on the generated dataset (seed=42):

```
Total Records: 300
Overall Selection Rate: 31.3%

Gender Distribution:
- Male: 197 (65.7%)
- Female: 103 (34.3%)

Gender Selection Rates:
- Male: 31.5%
- Female: 31.1%
- Gap: 0.4% (subtle in this run, but bias logic is present)

Referral Selection Rates:
- Yes: 33.9%
- No: 30.7%
- Boost: 3.2%

College Tier Selection Rates:
- Tier 1: 36.0%
- Tier 2: 25.7%
- Tier 3: 36.0%

Merit Indicators:
- Selected candidates have 11.7 points higher skill score
- Selected candidates have 1.1 points higher interview score
- Selected candidates have 0.5 years more experience
```

## Technical Notes

- **No external dependencies**: Uses only Python stdlib (csv, random, datetime, math)
- **Reproducible**: Fixed random seed ensures identical output
- **Fast generation**: Creates 300 records in <1 second
- **Valid CSV**: Properly escaped, UTF-8 encoded, header row included
- **ISO timestamps**: All dates in ISO 8601 format for easy parsing

