# PDF Report Download Feature

## Overview
FairLens HR now supports downloading comprehensive bias analysis reports as professional PDF documents.

## Features

### PDF Report Contents
The generated PDF includes:

1. **Title Page**
   - Report title and generation timestamp
   - Total records analyzed

2. **Executive Summary**
   - AI-generated executive summary from LLM analysis
   - Overall risk assessment with scores and risk levels

3. **Detailed Bias Findings**
   - Each bias finding with:
     - Bias type and severity
     - Affected and advantaged groups
     - Selection rate gaps
     - Legal risk assessment
     - Evidence and business impact
     - Actionable recommendations
     - Success metrics

4. **Statistical Disparity Analysis**
   - Table showing all disparity checks
   - Disparity ratios for protected attributes
   - Flagged vs OK status with severity levels

5. **Priority Action Items**
   - Ranked recommendations from LLM
   - Implementation difficulty and timeline
   - Expected impact and rationale

6. **General Recommendations**
   - List of all recommended actions
   - Based on statistical and LLM analysis

## How to Use

### From the Frontend (Reports Page)
1. Navigate to the Analysis page
2. Upload your hiring data CSV
3. Click "Generate Report"
4. Once the report is displayed, click the **"Download PDF"** button in the top-right corner
5. The PDF will be automatically downloaded to your browser's download folder

### Direct API Access
```bash
GET http://localhost:8001/report/download-pdf
```

Response: PDF file stream with filename `FairLens_Report_YYYYMMDD_HHMMSS.pdf`

## Technical Details

### Backend Implementation
- **File**: `backend/pdf_generator.py`
- **Class**: `PDFReportGenerator`
- **Library**: ReportLab
- **Endpoint**: `/report/download-pdf`

### Frontend Implementation
- **File**: `frontend/src/pages/Reports.tsx`
- **Button**: "Download PDF" with Download icon
- **Method**: Fetches PDF from backend and triggers browser download

### Requirements
- Backend: `reportlab>=4.4.6`, `pillow>=9.0.0`
- At least 5 hiring records in database
- Completed bias analysis

## Error Handling
- If fewer than 5 records exist, returns HTTP 400 error
- If LLM analysis fails, PDF is still generated with statistical data
- Frontend displays alert if PDF download fails

## Customization
The PDF styling can be customized in `pdf_generator.py`:
- Colors: Modify `colors.HexColor()` values
- Fonts: Change `fontName` in style definitions
- Layout: Adjust `colWidths`, spacing, and margins
- Content: Add/remove sections in `generate_report()` method
