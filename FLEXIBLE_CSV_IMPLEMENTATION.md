# Flexible CSV Upload Implementation

## Overview
The system has been updated to accept **ANY CSV format** for hiring data analysis, not just a strict predefined schema. The LLM (GPT-4o-mini) serves as the primary analysis engine for flexible formats.

## Key Changes

### 1. Backend Upload Logic (`main.py`)
- **Removed strict validation**: No longer requires exact 21 columns
- **Auto-detection**: Checks if uploaded CSV has standard structured format (candidate_name, age, gender, decision)
- **Dual storage paths**:
  - **Structured format**: Stores in SQLite database for ML + LLM analysis
  - **Flexible format**: Stores as JSON in `backend/uploads/latest_upload.json` for LLM-only analysis
- **Smart defaults**: When structured format detected, missing fields get sensible defaults instead of rejection

### 2. LLM Analyzer Flexibility (`llm_analysis.py`)
- **Auto-detects decision columns**: Looks for 'decision', 'hired', 'status', 'outcome', etc.
- **Auto-detects demographics**: Finds columns with keywords like 'gender', 'age', 'race', 'college', 'referral', etc.
- **Auto-detects scores**: Identifies numeric columns with 'score', 'rating', 'skill', 'performance' keywords
- **Dynamic aggregation**: Creates statistics for ANY detected demographic columns
- **Intersectional analysis**: Automatically crosses detected demographics if available
- **Sample data included**: Sends first 3 records to LLM for context on custom columns

### 3. Report Generation (`main.py`)
- **Dual data sources**: Checks both database and JSON file
- **Conditional ML analysis**: Only runs BiasAnalyzer if standard fields present
- **LLM-first approach**: LLM analysis runs on ANY data format
- **Graceful degradation**: System works with LLM-only analysis if ML fields missing

### 4. Frontend Updates (`Analysis.tsx`)
- **New messaging**: "Upload ANY CSV Format" with flexible format benefits
- **Clear guidance**: Explains dual analysis (ML + LLM vs LLM-only)
- **Sample still available**: Provides structured sample for optimal results

## How It Works

### Scenario 1: Structured Format (Recommended)
**CSV has:** candidate_name, age, gender, decision, technical_skills_score, etc.

**Process:**
1. ✅ Upload detected as structured format
2. ✅ Data stored in SQLite database
3. ✅ BiasAnalyzer runs statistical ML analysis (disparities, merit checks, integrity warnings)
4. ✅ LLMBiasAnalyzer runs comprehensive GPT analysis
5. ✅ Report includes both ML and LLM findings

**Advantages:** Most comprehensive analysis with statistical rigor + AI insights

### Scenario 2: Custom Format (Flexible)
**CSV has:** candidate_id, age_band, skill_score, experience_years, interview_score, referral, etc.

**Process:**
1. ✅ Upload detected as flexible format
2. ✅ Data stored as JSON in `backend/uploads/latest_upload.json`
3. ⚠️ BiasAnalyzer skipped (standard fields not present)
4. ✅ LLMBiasAnalyzer adapts to analyze available columns
5. ✅ Report includes LLM-only findings with dynamic column interpretation

**Advantages:** Works with any existing HR CSV format without data transformation

## Technical Details

### Upload Response
```json
{
  "status": "success",
  "successful": 250,
  "failed": 0,
  "total_records": 250,
  "format": "structured",  // or "flexible"
  "message": "Successfully imported 250 records (ML + LLM analysis)"  // or "(LLM analysis only)"
}
```

### Report Structure
```json
{
  "status": "success",
  "report": {
    "generated_at": "2025-01-20T10:30:00",
    "total_records": 250,
    "data_source": "structured",  // or "flexible"
    "analysis_types": ["ml", "llm"],  // or ["llm"]
    "disparity_checks": [...],  // Empty array if flexible format
    "merit_controlled_checks": [...],
    "integrity_warnings": [...],
    "recommendations": [...],
    "llm_analysis": {
      "executive_summary": "...",
      "bias_findings": [...],
      "overall_risk_assessment": {...},
      "priority_recommendations": [...]
    }
  }
}
```

### LLM Data Summary
The LLM receives a comprehensive summary with:
- `columns_present`: List of all CSV columns
- `raw_sample`: First 3 records for context
- `demographics`: Aggregations for detected demographic columns
- `skill_distributions`: Statistics for detected score/rating columns
- `intersectional_analysis`: Cross-tabulations when multiple demographics present
- `decision_column`: Auto-detected outcome column name

## Testing

### Test with Old Schema
The `sample_hiring_data.csv` (old schema) should now work:
```bash
# Upload via frontend or API
# Should get: format="flexible", analysis_types=["llm"]
# LLM will analyze: candidate_id, age_band, skill_score, experience_years, etc.
```

### Test with Custom Schema
Create any CSV with hiring data:
```csv
applicant,years_exp,education,hired,notes
John Smith,5,Masters,Yes,Great fit
Jane Doe,3,Bachelors,No,Needs more experience
```
System will detect: hired as decision column, analyze applicant demographics, years_exp patterns, etc.

## Benefits

1. **No Data Transformation Required**: Upload existing HR CSVs directly
2. **Intelligent Adaptation**: LLM understands context from column names
3. **Backward Compatible**: Structured format still gets optimal dual analysis
4. **Reduced Friction**: No upload rejections due to missing columns
5. **Flexible Analysis**: Works with various HR data collection formats

## Future Enhancements

- [ ] PDF report download feature
- [ ] Multi-file upload support
- [ ] Custom column mapping UI
- [ ] Schema detection preview before analysis
- [ ] Support for Excel (.xlsx) files
- [ ] Historical analysis comparison across multiple uploads
