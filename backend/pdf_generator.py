"""Professional PDF Report Generator for FairLens HR Bias Analysis"""
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfgen import canvas
from datetime import datetime
import io


class NumberedCanvas(canvas.Canvas):
    """Custom canvas for page numbers and footers"""
    def __init__(self, *args, **kwargs):
        canvas.Canvas.__init__(self, *args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

    def draw_page_number(self, page_count):
        self.setFont("Helvetica", 9)
        self.setFillColor(colors.HexColor('#94a3b8'))
        self.drawRightString(7.5*inch, 0.5*inch, f"Page {self._pageNumber} of {page_count}")
        self.drawString(1*inch, 0.5*inch, "FairLens HR | Hiring Bias Analysis Report")


def generate_pdf_report(report_data: dict) -> bytes:
    """Generate a comprehensive PDF report with professional styling"""
    
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, 
        pagesize=letter,
        rightMargin=0.75*inch, 
        leftMargin=0.75*inch,
        topMargin=0.75*inch, 
        bottomMargin=0.75*inch
    )
    
    elements = []
    styles = getSampleStyleSheet()
    
    # ============ CUSTOM STYLES ============
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=28,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=20,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    subtitle_style = ParagraphStyle(
        'Subtitle',
        parent=styles['Normal'],
        fontSize=14,
        textColor=colors.HexColor('#64748b'),
        alignment=TA_CENTER,
        spaceAfter=30
    )
    
    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=18,
        textColor=colors.HexColor('#0ea5e9'),
        spaceAfter=10,
        spaceBefore=20,
        fontName='Helvetica-Bold',
        borderPadding=10,
        borderColor=colors.HexColor('#0ea5e9'),
        borderWidth=0,
        leftIndent=0
    )
    
    subsection_heading = ParagraphStyle(
        'SubsectionHeading',
        parent=styles['Heading3'],
        fontSize=14,
        textColor=colors.HexColor('#0891b2'),
        spaceAfter=8,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )
    
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['BodyText'],
        fontSize=10,
        alignment=TA_JUSTIFY,
        spaceAfter=10,
        leading=14
    )
    
    # ============ COVER PAGE ============
    elements.append(Spacer(1, 1.5*inch))
    
    # Logo placeholder (could be replaced with actual logo)
    elements.append(Paragraph("⚖️", ParagraphStyle('Logo', fontSize=48, alignment=TA_CENTER, textColor=colors.HexColor('#0ea5e9'))))
    elements.append(Spacer(1, 0.3*inch))
    
    elements.append(Paragraph("FairLens HR", title_style))
    elements.append(Paragraph("Hiring Bias Analysis Report", subtitle_style))
    elements.append(Spacer(1, 0.2*inch))
    
    # Report info box
    info_data = [
        ["📅 Generated:", datetime.now().strftime("%B %d, %Y at %I:%M %p")],
        ["📊 Total Records:", f"<b>{report_data.get('total_records', 0)}</b>"],
        ["🔬 Analysis Type:", "Statistical ML Analysis"],
        ["🎯 Report Status:", "<font color='green'><b>Complete</b></font>"]
    ]
    
    info_table = Table(info_data, colWidths=[2.2*inch, 4*inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#475569')),
        ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#1e293b')),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('LEFTPADDING', (0, 0), (-1, -1), 15),
        ('RIGHTPADDING', (0, 0), (-1, -1), 15),
    ]))
    elements.append(info_table)
    
    elements.append(Spacer(1, 0.8*inch))
    disclaimer_text = """<i>This report contains statistical analysis of hiring patterns and identifies potential bias in recruitment processes. 
    All findings are based on data-driven analysis and should be reviewed in context with organizational policies and legal requirements.</i>"""
    disclaimer_style = ParagraphStyle('Disclaimer', parent=body_style, fontSize=9, textColor=colors.HexColor('#64748b'), alignment=TA_CENTER)
    elements.append(Paragraph(disclaimer_text, disclaimer_style))
    
    elements.append(PageBreak())
    
    # ============ DISPARITY ANALYSIS ============
    elements.append(Paragraph("📊 Disparity Analysis", section_heading))
    elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#0ea5e9'), spaceAfter=12))
    
    elements.append(Paragraph(
        "This section identifies <b>statistical disparities</b> across demographic groups in hiring outcomes. "
        "Disparities indicate differences in selection rates between groups that may warrant further investigation.",
        body_style
    ))
    elements.append(Spacer(1, 0.15*inch))
    
    disparity_checks = report_data.get('disparity_checks', [])
    if disparity_checks:
        for check in disparity_checks:
            attr = check.get('attribute', 'N/A')
            flagged = check.get('flagged', False)
            ratio = check.get('disparity_ratio', 0)
            
            # Attribute header with flag indicator
            flag_emoji = "🚩" if flagged else "✅"
            attr_color = "red" if flagged else "green"
            
            elements.append(Paragraph(
                f"{flag_emoji} <b><font color='{attr_color}'>{attr.replace('_', ' ').title()}</font></b> "
                f"<font size=9>(Disparity Ratio: {ratio:.2f})</font>",
                subsection_heading
            ))
            
            # Breakdown table with color coding
            breakdown = check.get('breakdown', [])
            if breakdown:
                table_data = [["Group", "Total", "Selected", "Selection Rate", "Status"]]
                
                max_rate = max([item.get('selection_rate', 0) for item in breakdown])
                
                for item in breakdown:
                    rate = item.get('selection_rate', 0)
                    status = "⚠️ Low" if rate < max_rate * 0.8 else "✓ Normal"
                    status_color = "orange" if rate < max_rate * 0.8 else "green"
                    
                    table_data.append([
                        item.get('group', 'N/A'),
                        str(item.get('total', 0)),
                        str(item.get('selected', 0)),
                        f"<b>{rate:.1f}%</b>",
                        f"<font color='{status_color}'>{status}</font>"
                    ])
                
                disp_table = Table(table_data, colWidths=[1.8*inch, 1.2*inch, 1.2*inch, 1.5*inch, 1.3*inch])
                disp_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0ea5e9')),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 10),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
                    ('TOPPADDING', (0, 0), (-1, 0), 10),
                    ('BACKGROUND', (0, 1), (-1, -1), colors.white),
                    ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')]),
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ]))
                elements.append(disp_table)
                elements.append(Spacer(1, 0.2*inch))
    else:
        elements.append(Paragraph("✅ <font color='green'>No disparity checks available.</font>", body_style))
    
    elements.append(PageBreak())
    
    # ============ INTEGRITY WARNINGS ============
    elements.append(Paragraph("⚠️ Data Integrity Warnings", section_heading))
    elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#f59e0b'), spaceAfter=12))
    
    elements.append(Paragraph(
        "Data quality issues that may affect the reliability of the analysis. These should be addressed to ensure accurate results.",
        body_style
    ))
    elements.append(Spacer(1, 0.15*inch))
    
    integrity_warnings = report_data.get('integrity_warnings', [])
    if integrity_warnings:
        warning_data = [["⚠️ Type", "Severity", "Description"]]
        
        for warning in integrity_warnings:
            warning_type = warning.get('type', 'N/A')
            severity = warning.get('severity', 'Medium')
            message = warning.get('message', 'No details')
            
            severity_colors = {
                'High': '#ef4444',
                'Medium': '#f59e0b',
                'Low': '#10b981'
            }
            severity_color = severity_colors.get(severity, '#64748b')
            
            warning_data.append([
                warning_type,
                f"<font color='{severity_color}'><b>{severity}</b></font>",
                message[:80] + "..." if len(message) > 80 else message
            ])
        
        warning_table = Table(warning_data, colWidths=[2*inch, 1.3*inch, 3.7*inch])
        warning_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f59e0b')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (1, -1), 'CENTER'),
            ('ALIGN', (2, 0), (2, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
            ('TOPPADDING', (0, 0), (-1, 0), 10),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#fffbeb')),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#fbbf24')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('LEFTPADDING', (2, 1), (2, -1), 10),
        ]))
        elements.append(warning_table)
    else:
        elements.append(Paragraph("✅ <font color='green'><b>No data integrity issues detected.</b> Your data quality is excellent!</font>", body_style))
    
    elements.append(PageBreak())
    
    # ============ RECOMMENDATIONS ============
    elements.append(Paragraph("💡 Recommended Actions", section_heading))
    elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#8b5cf6'), spaceAfter=12))
    
    elements.append(Paragraph(
        "Actionable, evidence-based recommendations to address identified biases and improve hiring fairness.",
        body_style
    ))
    elements.append(Spacer(1, 0.15*inch))
    
    recommendations = report_data.get('recommendations', [])
    if recommendations:
        for idx, rec in enumerate(recommendations, 1):
            # Priority indicator
            priority = "🔴 High" if idx <= 2 else "🟡 Medium" if idx <= 4 else "🟢 Low"
            
            rec_style = ParagraphStyle(
                'RecStyle',
                parent=body_style,
                leftIndent=30,
                bulletIndent=10,
                spaceBefore=5,
                spaceAfter=8,
                fontSize=10
            )
            elements.append(Paragraph(
                f"<b>{idx}. [{priority} Priority]</b> {rec}",
                rec_style
            ))
    else:
        elements.append(Paragraph("✅ <font color='green'>No specific recommendations - your hiring process appears fair!</font>", body_style))
    
    # ============ CONCLUSION ============
    elements.append(Spacer(1, 0.3*inch))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#cbd5e1'), spaceAfter=15))
    
    conclusion_style = ParagraphStyle('Conclusion', parent=body_style, fontSize=9, textColor=colors.HexColor('#64748b'), alignment=TA_CENTER)
    elements.append(Paragraph(
        f"<b>Report Generated:</b> {datetime.now().strftime('%B %d, %Y at %I:%M %p')} | "
        f"<b>Records Analyzed:</b> {report_data.get('total_records', 0)} | "
        "<b>FairLens HR</b> © 2025",
        conclusion_style
    ))
    
    # Build PDF with custom canvas for page numbers
    doc.build(elements, canvasmaker=NumberedCanvas)
    
    pdf_data = buffer.getvalue()
    buffer.close()
    
    return pdf_data
