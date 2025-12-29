import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText,
  AlertTriangle,
  CheckCircle2,
  Download,
  RefreshCw,
  Shield,
  TrendingUp,
  Users,
  Award,
  X
} from 'lucide-react';
import { api, GeneratedReport } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

const Reports = () => {
  const { toast } = useToast();
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [generating, setGenerating] = useState(false);

  const generateReport = async () => {
    try {
      setGenerating(true);
      
      const reportData = await api.generateReport();
      setReport(reportData);
      
      toast({
        title: 'Report Generated!',
        description: 'Fairness analysis completed successfully',
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.detail || 'Failed to generate report',
        variant: 'destructive',
      });
    } finally {
      setGenerating(false);
    }
  };

  const downloadJSON = () => {
    if (!report) return;
    
    const blob = new Blob([JSON.stringify(report.report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fairlens-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    if (!report) return;
    
    const blob = new Blob([report.csv_summary], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fairlens-summary-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return <Badge variant="destructive">High Risk</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Medium Risk</Badge>;
      case 'low':
        return <Badge variant="outline">Low Risk</Badge>;
      default:
        return <Badge>{severity}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Fairness Reports</h1>
              <p className="text-gray-600 text-sm">Generate comprehensive bias audits with actionable recommendations</p>
            </div>
          </div>
          {report && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={downloadJSON} size="sm">
                <Download className="w-4 h-4 mr-2" />
                JSON
              </Button>
              <Button variant="outline" onClick={downloadCSV} size="sm">
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Generate Report CTA */}
      {!report && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="glass border-green-500/20">
            <div className="text-center py-12 space-y-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-purple-500/20 flex items-center justify-center"
              >
                <Shield className="w-10 h-10 text-green-400" />
              </motion.div>
              
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Ready to Audit Your Hiring Process?</h2>
                <p className="text-white/70 max-w-2xl mx-auto">
                  Click below to run a comprehensive fairness analysis. The system will check for disparities across 
                  protected groups and flag integrity issues.
                </p>
              </div>
              
              <Button
                onClick={generateReport}
                disabled={generating}
                size="lg"
                className="bg-gradient-to-r from-green-500 to-purple-500 hover:from-green-600 hover:to-purple-600"
              >
                {generating ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Generating Report...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Generate Fairness Report
                  </>
                )}
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Report Results */}
      {report?.report && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <p className="text-white/60 text-sm">
              Generated on {report.report.generated_at ? new Date(report.report.generated_at).toLocaleString() : 'Just now'}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    // Prepare executive summary from the report
                    const executiveSummary = {
                      total_records: report.report.total_records || 0,
                      high_risk_flags: report.report.disparity_checks?.filter((c: any) => c.flagged)?.length || 0,
                      medium_risk_flags: report.report.merit_controlled_checks?.filter((c: any) => c.flagged)?.length || 0,
                      integrity_issues: report.report.integrity_warnings?.length || 0,
                      recommendation_count: report.report.recommendations?.length || 0
                    };

                    const pdfData = {
                      status: 'success',
                      report: report.report,
                      executive_summary: executiveSummary
                    };

                    const response = await fetch('http://localhost:8000/report/download-pdf', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify(pdfData),
                    });
                    
                    if (!response.ok) throw new Error('Failed to generate PDF');
                    
                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `FairLens_Report_${new Date().toISOString().slice(0,10)}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                    
                    toast({
                      title: 'PDF Downloaded!',
                      description: 'Your bias analysis report has been downloaded',
                    });
                  } catch (error) {
                    console.error('PDF download failed:', error);
                    toast({
                      title: 'Error',
                      description: 'Failed to download PDF. Please try again.',
                      variant: 'destructive',
                    });
                  }
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReport(null)}
              >
                <X className="w-4 h-4 mr-2" />
                Clear Report
              </Button>
            </div>
          </div>

          {/* Executive Summary */}
          {report.report?.llm_analysis?.executive_summary && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="glass border-purple-500/20">
                <div className="flex items-start gap-3 mb-4">
                  <Award className="w-5 h-5 text-purple-400 mt-0.5" />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-2">Executive Summary</h2>
                    <p className="text-white/80 whitespace-pre-wrap">
                      {report.report.llm_analysis.executive_summary}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Disparity Checks */}
          {report.report?.disparity_checks && report.report.disparity_checks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="glass border-red-500/20">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5" />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-4">Disparity Checks</h2>
                    <div className="space-y-3">
                      {report.report.disparity_checks.map((check: any, idx: number) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.1 }}
                          className="p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="text-base font-semibold text-white">{check.attribute}</h3>
                            {getSeverityBadge(check.severity || 'Medium')}
                          </div>
                          <p className="text-sm text-white/70 mb-2">
                            Disparity Ratio: <strong>{check.disparity_ratio}</strong>
                            {check.flagged && <span className="text-red-400 ml-2"> ⚠ FLAGGED</span>}
                          </p>
                          <p className="text-xs text-white/60">{check.message}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Integrity Warnings */}
          {report.report?.integrity_warnings && report.report.integrity_warnings.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card className="glass border-yellow-500/20">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-4">Integrity Warnings</h2>
                    <div className="space-y-2">
                      {report.report.integrity_warnings.map((warning: any, idx: number) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.05 }}
                          className="flex items-start gap-2 p-3 rounded bg-yellow-500/10 border border-yellow-500/20"
                        >
                          <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-white">{warning.type || 'Warning'}</p>
                            <p className="text-xs text-white/70 mt-1">{warning.message || warning}</p>
                          </div>
                          {warning.severity && getSeverityBadge(warning.severity)}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Recommended Actions */}
          {report.report?.recommendations && report.report.recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="glass border-green-500/20">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5" />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-4">Recommended Actions</h2>
                    <ul className="space-y-2">
                      {report.report.recommendations.map((action: string, idx: number) => (
                        <motion.li
                          key={idx}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.05 }}
                          className="flex items-start gap-2 p-3 rounded bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-white/80">{action}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Regenerate Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex justify-center pt-4"
          >
            <Button
              onClick={generateReport}
              disabled={generating}
              variant="outline"
              size="lg"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerate Report
            </Button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Reports;
