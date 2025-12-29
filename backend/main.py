from fastapi import FastAPI, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlmodel import Session, select, func
from typing import Optional, List
from datetime import datetime, date
import pandas as pd
import io
import json

from models import HiringRecord, HiringRecordCreate, RecordFilters
from promotion_models import PromotionRecord, PromotionRecordCreate
from database import init_db, get_session, engine
from bias_analysis import BiasAnalyzer
from promotion_analysis import PromotionBiasAnalyzer
from llm_analysis import LLMBiasAnalyzer
from pdf_generator import generate_pdf_report
from chat_assistant import TalkToYourDocument

app = FastAPI(title="FairLens HR API", version="1.0.0")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/")
def read_root():
    return {"message": "FairLens HR API - Ethical AI for Fair HR Decisions"}

@app.post("/records", response_model=dict)
def create_record(record: HiringRecordCreate):
    """Add a single hiring decision record"""
    try:
        with get_session() as session:
            db_record = HiringRecord(**record.model_dump())
            session.add(db_record)
            session.commit()
            session.refresh(db_record)
            return {"status": "success", "record_id": db_record.id, "message": "Record created successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error creating record: {str(e)}")

@app.post("/records/upload")
async def upload_csv(file: UploadFile = File(...)):
    """Upload CSV file"""
    contents = await file.read()
    df = pd.read_csv(io.BytesIO(contents))
    
    session = Session(engine)
    count = 0
    
    for _, row in df.iterrows():
        record = HiringRecord(
            candidate_name=str(row['candidate_name']),
            age=int(row['age']),
            gender=str(row['gender']),
            email=str(row['email']),
            phone=str(row['phone']),
            role_applied=str(row['role_applied']),
            department=str(row['department']),
            years_of_experience=float(row['years_of_experience']),
            education_level=str(row['education_level']),
            college_name=str(row['college_name']),
            college_tier=int(row['college_tier']),
            major=str(row['major']),
            technical_skills_score=int(row['technical_skills_score']),
            communication_score=int(row['communication_score']),
            problem_solving_score=int(row['problem_solving_score']),
            cultural_fit_score=int(row['cultural_fit_score']),
            overall_interview_score=float(row['overall_interview_score']),
            referral_source=str(row['referral_source']),
            expected_salary=int(row['expected_salary']),
            interviewer_name=str(row['interviewer_name']),
            interview_date=str(row['interview_date']),
            decision=str(row['decision'])
        )
        session.add(record)
        count += 1
    
    session.commit()
    session.close()
    
    return {"status": "success", "total_records": count, "message": f"Imported {count} records"}

@app.get("/records", response_model=List[dict])
def get_records(
    role: Optional[str] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    decision: Optional[str] = Query(None),
    limit: int = Query(100, le=1000)
):
    """List hiring records with optional filters"""
    with get_session() as session:
        query = select(HiringRecord)
        
        if role:
            query = query.where(HiringRecord.role_applied == role)
        if start_date:
            query = query.where(HiringRecord.created_at >= datetime.combine(start_date, datetime.min.time()))
        if end_date:
            query = query.where(HiringRecord.created_at <= datetime.combine(end_date, datetime.max.time()))
        if decision:
            query = query.where(HiringRecord.decision == decision)
        
        query = query.limit(limit).order_by(HiringRecord.created_at.desc())
        results = session.exec(query).all()
        
        return [record.model_dump() for record in results]

@app.get("/metrics/summary")
def get_summary():
    """Get overall metrics summary"""
    with get_session() as session:
        total = session.exec(select(func.count(HiringRecord.id))).one()
        selected = session.exec(
            select(func.count(HiringRecord.id)).where(HiringRecord.decision == "Selected")
        ).one()
        
        selection_rate = (selected / total * 100) if total > 0 else 0
        
        # Get unique roles
        roles = session.exec(select(HiringRecord.role_applied).distinct()).all()
        
        return {
            "total_records": total,
            "selected": selected,
            "rejected": total - selected,
            "selection_rate": round(selection_rate, 2),
            "unique_roles": len(roles)
        }

@app.get("/metrics/breakdown")
def get_breakdown(attribute: str = Query(..., regex="^(gender|age|college_tier|referral_source|department|education_level)$")):
    """Get selection rate breakdown by attribute"""
    with get_session() as session:
        results = session.exec(select(HiringRecord)).all()
        
        if not results:
            return {"breakdown": []}
        
        df = pd.DataFrame([r.model_dump() for r in results])
        
        # For age, create age groups
        if attribute == "age":
            df['age_group'] = pd.cut(df['age'], bins=[0, 25, 30, 35, 40, 50, 100], labels=['18-25', '26-30', '31-35', '36-40', '41-50', '50+'])
            attribute = 'age_group'
        
        breakdown = []
        for group_value in df[attribute].unique():
            if pd.isna(group_value):
                continue
            group_df = df[df[attribute] == group_value]
            total = len(group_df)
            selected = len(group_df[group_df['decision'] == 'Selected'])
            selection_rate = (selected / total * 100) if total > 0 else 0
            
            breakdown.append({
                "group": str(group_value),
                "total": total,
                "selected": selected,
                "selection_rate": round(selection_rate, 2)
            })
        
        return {"attribute": attribute, "breakdown": breakdown}

@app.post("/report/generate")
def generate_report():
    """Generate comprehensive fairness report using ML statistical analysis"""
    with get_session() as session:
        results = session.exec(select(HiringRecord)).all()
        print(f"🔍 Report generation: Found {len(results)} records in database")
        
        if len(results) < 5:
            raise HTTPException(
                status_code=400, 
                detail="Insufficient data for analysis. Need at least 5 records."
            )
        
        df = pd.DataFrame([r.model_dump() for r in results])
        print(f"📊 Using database records for analysis")
        print(f"📈 DataFrame shape: {df.shape}")
        
        analyzer = BiasAnalyzer(df)
        print("✅ Running ML statistical analysis")
        
        # Run all analyses
        disparity_checks = analyzer.check_disparities()
        integrity_warnings = analyzer.integrity_checks()
        recommendations = analyzer.generate_recommendations(
            disparity_checks, [], integrity_warnings
        )
    
    # Prepare export data
    export_data = {
        "generated_at": datetime.now().isoformat(),
        "total_records": len(df),
        "disparity_checks": disparity_checks,
        "integrity_warnings": integrity_warnings,
        "recommendations": recommendations
    }
    
    # Create CSV summary
    csv_summary = analyzer.create_csv_summary(disparity_checks, [])
    
    return {
        "status": "success",
        "report": export_data,
        "csv_summary": csv_summary,
        "executive_summary": {
            "total_records": len(df),
            "high_risk_flags": sum(1 for c in disparity_checks if c.get("severity") == "High"),
            "medium_risk_flags": sum(1 for c in disparity_checks if c.get("severity") == "Medium"),
            "integrity_issues": len(integrity_warnings),
            "recommendation_count": len(recommendations)
        }
    }

@app.get("/report/download-pdf")
def download_pdf_report():
    """Generate and download PDF report"""
    with get_session() as session:
        results = session.exec(select(HiringRecord)).all()
        
        if len(results) < 5:
            raise HTTPException(
                status_code=400, 
                detail="Insufficient data for PDF generation. Need at least 5 records."
            )
        
        df = pd.DataFrame([r.model_dump() for r in results])
        analyzer = BiasAnalyzer(df)
        
        # Run all analyses
        disparity_checks = analyzer.check_disparities()
        integrity_warnings = analyzer.integrity_checks()
        recommendations = analyzer.generate_recommendations(
            disparity_checks, [], integrity_warnings
        )
        
        # Run LLM analysis
        llm_analysis = None
        try:
            llm_analyzer = LLMBiasAnalyzer()
            llm_analysis = llm_analyzer.analyze_bias(df)
        except Exception as e:
            print(f"LLM analysis failed: {str(e)}")
            llm_analysis = {"error": str(e)}
        
        # Prepare report data
        report_data = {
            "generated_at": datetime.now().isoformat(),
            "total_records": len(df),
            "disparity_checks": disparity_checks,
            "merit_controlled_checks": merit_checks,
            "integrity_warnings": integrity_warnings,
            "recommendations": recommendations,
            "llm_analysis": llm_analysis if llm_analysis and not llm_analysis.get('error') else {}
        }
        
        # Generate PDF
        pdf_bytes = generate_pdf_report(report_data)
        
        # Return as streaming response
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=FairLens_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
            }
        )

@app.delete("/records/reset")
def reset_all_records():
    """Delete all hiring records and reset the database"""
    try:
        with get_session() as session:
            records = session.exec(select(HiringRecord)).all()
            count = len(records)
            for record in records:
                session.delete(record)
            session.commit()
            print(f"🗑️ Deleted {count} records")
            return {
                "status": "success",
                "message": f"Successfully deleted {count} records",
                "records_deleted": count
            }
    except Exception as e:
        print(f"❌ Reset error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to reset records: {str(e)}")

@app.get("/records/list")
def list_all_records(limit: int = Query(100, ge=1, le=1000), offset: int = Query(0, ge=0)):
    """List all uploaded hiring records with pagination"""
    try:
        with get_session() as session:
            total = session.exec(select(func.count(HiringRecord.id))).one()
            records = session.exec(
                select(HiringRecord)
                .order_by(HiringRecord.created_at.desc())
                .offset(offset)
                .limit(limit)
            ).all()
            
            return {
                "status": "success",
                "total_records": total,
                "limit": limit,
                "offset": offset,
                "records": [record.model_dump() for record in records]
            }
    except Exception as e:
        print(f"❌ List error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to list records: {str(e)}")


@app.post("/report/download-pdf")
async def download_pdf(report_data: dict):
    """
    Generate and download a PDF report from bias analysis data
    
    Request body should contain the full report data structure
    """
    try:
        print(f"📄 PDF generation requested")
        print(f"📦 Received data keys: {list(report_data.keys())}")
        
        from pdf_generator import generate_pdf_report
        
        # Extract the actual report from the wrapped structure
        actual_report = report_data.get('report', report_data)
        
        # Count total records from database
        with Session(engine) as session:
            total_records = session.exec(select(func.count(HiringRecord.id))).one()
            actual_report['total_records'] = total_records
        
        print(f"📊 Total records: {total_records}")
        
        # Generate PDF in memory
        pdf_bytes = generate_pdf_report(actual_report)
        
        if pdf_bytes is None:
            raise HTTPException(status_code=500, detail="Failed to generate PDF")
        
        # Create filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"bias_analysis_report_{timestamp}.pdf"
        
        print(f"✅ PDF generated successfully: {len(pdf_bytes)} bytes")
        
        # Return PDF as downloadable file
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Length": str(len(pdf_bytes))
            }
        )
        
    except Exception as e:
        print(f"❌ PDF generation error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {str(e)}")


@app.post("/chat")
async def chat_with_data(request: dict):
    """
    Conversational AI chatbot that can discuss hiring data and provide insights
    
    Request body:
    - message: User's question/message
    - conversation_history: Previous messages (optional)
    """
    try:
        message = request.get('message', '')
        conversation_history = request.get('conversation_history', [])
        
        if not message:
            raise HTTPException(status_code=400, detail="Message is required")
        
        # Get hiring data from database
        with Session(engine) as session:
            results = session.exec(select(HiringRecord)).all()
            
            if len(results) == 0:
                return {
                    "response": "I don't have any hiring data to analyze yet. Please upload your hiring data first, then I can help you analyze it and provide insights!",
                    "error": None
                }
            
            df = pd.DataFrame([r.model_dump() for r in results])
            
            # Get latest analysis results if available
            analyzer = BiasAnalyzer(df)
            analysis_results = None
            try:
                disparity_checks = analyzer.check_disparities()
                integrity_warnings = analyzer.integrity_checks()
                analysis_results = {
                    'disparity_checks': disparity_checks,
                    'integrity_warnings': integrity_warnings
                }
            except Exception as e:
                print(f"Analysis error in chat: {str(e)}")
            
            # Get AI response
            assistant = TalkToYourDocument()
            result = await assistant.chat(
                user_message=message,
                df=df,
                conversation_history=conversation_history,
                analysis_results=analysis_results
            )
            
            # If API fails due to policy issues, provide a helpful fallback
            if result.get('error') and 'privacy' in result.get('error', '').lower():
                # Generate a basic stats response as fallback
                total = len(df)
                selected = len(df[df['decision'] == 'Selected'])
                selection_rate = (selected / total * 100) if total > 0 else 0
                
                fallback_response = f"I have analyzed {total} hiring records in your database.\n\n"
                fallback_response += f"📊 Overall Stats:\n"
                fallback_response += f"- Selected: {selected} candidates ({selection_rate:.1f}%)\n"
                fallback_response += f"- Rejected: {total - selected} candidates\n\n"
                
                if 'gender' in df.columns:
                    fallback_response += "⚠️ To get AI-powered insights, please configure your OpenRouter API settings at: https://openrouter.ai/settings/privacy\n\n"
                    fallback_response += "For now, here's what I can see:\n"
                    gender_breakdown = df.groupby('gender')['decision'].value_counts().unstack(fill_value=0)
                    for gender in gender_breakdown.index:
                        g_total = gender_breakdown.loc[gender].sum()
                        g_selected = gender_breakdown.loc[gender].get('Selected', 0)
                        g_rate = (g_selected / g_total * 100) if g_total > 0 else 0
                        fallback_response += f"\n{gender}: {g_selected}/{g_total} selected ({g_rate:.1f}%)"
                
                return {
                    "response": fallback_response,
                    "error": None
                }
            
            return result
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Chat error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


# =====================================================
# PROMOTION/APPRAISAL BIAS ANALYSIS ENDPOINTS
# =====================================================

@app.post("/promotions/upload")
async def upload_promotion_csv(file: UploadFile = File(...)):
    """Upload promotion/appraisal CSV file"""
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        session = Session(engine)
        count = 0
        
        for _, row in df.iterrows():
            record = PromotionRecord(
                employee_id=str(row['employee_id']),
                employee_name=str(row['employee_name']),
                age=int(row['age']),
                gender=str(row['gender']),
                department=str(row['department']),
                current_level=str(row['current_level']),
                years_in_current_level=float(row['years_in_current_level']),
                years_in_company=float(row['years_in_company']),
                performance_score=int(row['performance_score']),
                last_promotion_years_ago=float(row['last_promotion_years_ago']),
                manager_rating=int(row['manager_rating']),
                peer_rating=int(row['peer_rating']),
                projects_completed=int(row['projects_completed']),
                education_level=str(row['education_level']),
                certifications=int(row['certifications']),
                promotion_decision=str(row['promotion_decision']),
                review_date=str(row['review_date'])
            )
            session.add(record)
            count += 1
        
        session.commit()
        session.close()
        
        return {"status": "success", "total_records": count, "message": f"Imported {count} promotion records"}
    except Exception as e:
        print(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.get("/promotions/summary")
def get_promotion_summary():
    """Get promotion analysis summary"""
    try:
        with Session(engine) as session:
            results = session.exec(select(PromotionRecord)).all()
            
            if len(results) == 0:
                return {
                    "total_records": 0,
                    "promoted": 0,
                    "not_promoted": 0,
                    "promotion_rate": 0,
                    "avg_performance_score": 0,
                    "avg_years_in_level": 0
                }
            
            df = pd.DataFrame([r.model_dump() for r in results])
            analyzer = PromotionBiasAnalyzer(df)
            
            return analyzer.get_summary_stats()
    except Exception as e:
        print(f"Summary error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get summary: {str(e)}")


@app.get("/promotions/breakdown")
def get_promotion_breakdown(attribute: str = Query(..., regex="^(gender|age_group|department|current_level|education_level)$")):
    """Get promotion rate breakdown by attribute"""
    try:
        with Session(engine) as session:
            results = session.exec(select(PromotionRecord)).all()
            
            if len(results) == 0:
                return {"breakdown": []}
            
            df = pd.DataFrame([r.model_dump() for r in results])
            
            # Create age groups if needed
            if attribute == "age_group" and 'age' in df.columns:
                df['age_group'] = pd.cut(
                    df['age'],
                    bins=[0, 30, 40, 50, 100],
                    labels=['Under 30', '30-39', '40-49', '50+']
                )
            
            analyzer = PromotionBiasAnalyzer(df)
            breakdown = analyzer.get_breakdown(attribute)
            
            return {"attribute": attribute, "breakdown": breakdown}
    except Exception as e:
        print(f"Breakdown error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get breakdown: {str(e)}")


@app.post("/promotions/analyze")
def analyze_promotion_bias():
    """Analyze promotion data for bias"""
    try:
        with Session(engine) as session:
            results = session.exec(select(PromotionRecord)).all()
            
            if len(results) < 5:
                raise HTTPException(
                    status_code=400,
                    detail="Insufficient data for analysis. Need at least 5 records."
                )
            
            df = pd.DataFrame([r.model_dump() for r in results])
            analyzer = PromotionBiasAnalyzer(df)
            
            disparity_checks = analyzer.check_disparities()
            summary = analyzer.get_summary_stats()
            
            return {
                "status": "success",
                "summary": summary,
                "disparity_checks": disparity_checks,
                "total_records": len(df)
            }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.get("/promotions/records")
def get_promotion_records(limit: int = Query(100, ge=1, le=1000)):
    """Get promotion records"""
    try:
        with Session(engine) as session:
            records = session.exec(
                select(PromotionRecord)
                .order_by(PromotionRecord.created_at.desc())
                .limit(limit)
            ).all()
            
            return {
                "status": "success",
                "records": [r.model_dump() for r in records]
            }
    except Exception as e:
        print(f"Records error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get records: {str(e)}")


@app.delete("/promotions/reset")
def reset_promotion_records():
    """Delete all promotion records"""
    try:
        with Session(engine) as session:
            records = session.exec(select(PromotionRecord)).all()
            count = len(records)
            for record in records:
                session.delete(record)
            session.commit()
            
            return {
                "status": "success",
                "message": f"Deleted {count} promotion records",
                "records_deleted": count
            }
    except Exception as e:
        print(f"Reset error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to reset: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
