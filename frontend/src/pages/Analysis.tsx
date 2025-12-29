import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Upload as UploadIcon, 
  FileText,
  CheckCircle2,
  AlertTriangle,
  Download,
  X,
  FileSpreadsheet,
  Sparkles,
  TrendingUp,
  Shield,
  Award,
  AlertCircle,
  Zap,
  RefreshCw
} from 'lucide-react';
import { api, GeneratedReport, DisparityCheck, IntegrityWarning } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const Analysis = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'report'>('upload');

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      console.log('📤 API call starting for:', file.name);
      return api.uploadCSV(file);
    },
    onSuccess: (data) => {
      console.log('✅ Upload success:', data);
      setUploadResult(data);
      toast({
        title: 'Success!',
        description: `${data.successful} records uploaded successfully. Generating report...`,
      });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      // Auto-generate report after successful upload
      setTimeout(() => {
        reportMutation.mutate();
      }, 500);
    },
    onError: (error: any) => {
      console.error('❌ Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: error.response?.data?.detail || error.message || 'Failed to upload CSV',
        variant: 'destructive',
      });
    },
  });

  // Generate report mutation
  const reportMutation = useMutation({
    mutationFn: () => api.generateReport(),
    onSuccess: (data) => {
      setReport(data);
      setActiveTab('report');
      toast({
        title: 'Report Generated!',
        description: 'Fairness analysis completed successfully. Scroll down to view.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to generate report',
        variant: 'destructive',
      });
    },
  });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
        setUploadResult(null);
      } else {
        toast({
          title: 'Invalid File',
          description: 'Please upload a CSV file',
          variant: 'destructive',
        });
      }
    }
  }, [toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setUploadResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setShowConfirmDialog(true);
  };

  const confirmUpload = async () => {
    if (!file) return;
    console.log('🚀 Uploading file:', file.name, file.size, 'bytes');
    setShowConfirmDialog(false);
    uploadMutation.mutate(file);
    setFile(null);
  };

  const handleGenerateReport = () => {
    reportMutation.mutate();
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

  const downloadSampleCSV = () => {
    const sampleData = `candidate_name,age,gender,email,phone,role_applied,department,years_of_experience,education_level,college_name,college_tier,major,technical_skills_score,communication_score,problem_solving_score,cultural_fit_score,overall_interview_score,referral_source,previous_company,current_salary,expected_salary,interviewer_name,interview_date,decision,decision_notes
John Smith,28,Male,john.smith@email.com,+1-555-0101,Software Engineer,Engineering,5,Master,Stanford University,1,Computer Science,88,85,90,82,8.5,LinkedIn,Google,120000,150000,Sarah Johnson,2025-01-15,Selected,Strong technical skills
Emily Davis,32,Female,emily.davis@email.com,+1-555-0102,Data Analyst,Analytics,3,Bachelor,UC Berkeley,1,Statistics,75,88,78,85,7.8,Referral,Microsoft,95000,120000,Michael Chen,2025-01-16,Selected,Excellent communication
Michael Brown,45,Male,michael.brown@email.com,+1-555-0103,Product Manager,Product,8,Master,MIT,1,Business,82,92,88,90,9.0,Company Website,Amazon,140000,180000,Jennifer Lee,2025-01-17,Selected,Outstanding leadership`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_hiring_records.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">High Risk</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Medium Risk</Badge>;
      case 'low':
        return <Badge variant="outline">Low Risk</Badge>;
      default:
        return <Badge>{severity}</Badge>;
    }
  };

  console.log('Analysis component rendering', { file, report, activeTab });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6 min-h-screen">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Bias Analysis</h1>
              <p className="text-white/60 text-sm">Upload data, generate report, and view insights</p>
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

      {/* Single Page Flow - No tabs needed */}
      <div className="space-y-6">
        {/* Step 1: Upload Section (always visible) */}
        {!report && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Info Banner */}
            <Card className="glass border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-cyan-500/10">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white mb-2">� CSV Format Requirements</h3>
                  <ul className="text-xs text-white/70 space-y-1 mb-3">
                    <li>✅ <strong>Required Fields:</strong> candidate_name, age, gender, email, phone, role_applied, department, years_of_experience, education_level, college_name, college_tier, major, technical_skills_score, communication_score, problem_solving_score, cultural_fit_score, overall_interview_score, referral_source, expected_salary, interviewer_name, interview_date, decision</li>
                    <li>📌 <strong>Optional Fields:</strong> previous_company, current_salary, decision_notes</li>
                    <li>🔢 <strong>Minimum:</strong> At least 5 records for meaningful statistical analysis</li>
                  </ul>
                  <Button variant="outline" size="sm" onClick={downloadSampleCSV}>
                    <Download className="w-3 h-3 mr-2" />
                    Download Sample CSV
                  </Button>
                </div>
              </div>
            </Card>

            {/* Upload Zone */}
            <Card className="glass">
              <div
                className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                  dragActive
                    ? 'border-purple-500 bg-purple-500/10 scale-[1.02]'
                    : 'border-white/20 hover:border-white/40'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="csv-upload"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                {file ? (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 max-w-md mx-auto">
                      <FileText className="w-8 h-8 text-green-400 flex-shrink-0" />
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-sm font-medium text-white truncate">{file.name}</p>
                        <p className="text-xs text-white/60">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <button
                        onClick={() => setFile(null)}
                        className="p-1.5 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
                      >
                        <X className="w-4 h-4 text-white/60" />
                      </button>
                    </div>
                    
                    <Button
                      onClick={handleUpload}
                      disabled={uploadMutation.isPending}
                      className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                      size="lg"
                    >
                      {uploadMutation.isPending ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                          />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <UploadIcon className="w-4 h-4 mr-2" />
                          Upload & Analyze
                        </>
                      )}
                    </Button>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    <motion.div
                      className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <FileSpreadsheet className="w-10 h-10 text-purple-400" />
                    </motion.div>
                    <div>
                      <p className="text-white text-lg mb-1 font-medium">
                        Drag and drop your CSV file here
                      </p>
                      <p className="text-white/50 text-sm mb-4">or</p>
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => document.getElementById('csv-upload')?.click()}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Browse Files
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Upload Result */}
            {uploadResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="glass border-green-500/20">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white mb-3">Upload Summary</h3>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="text-center p-3 rounded-lg bg-white/5">
                          <div className="text-white/60 text-xs mb-1">Total</div>
                          <div className="text-xl font-bold text-white">{uploadResult.total_records || 0}</div>
                        </div>
                        <div className="text-center p-3 rounded-lg bg-green-500/10">
                          <div className="text-green-400 text-xs mb-1">Success</div>
                          <div className="text-xl font-bold text-green-400">{uploadResult.successful || 0}</div>
                        </div>
                        {uploadResult.failed > 0 && (
                          <div className="text-center p-3 rounded-lg bg-red-500/10">
                            <div className="text-red-400 text-xs mb-1">Failed</div>
                            <div className="text-xl font-bold text-red-400">{uploadResult.failed}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Step 2: Loading State (shown during analysis) */}
        {reportMutation.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="glass border-purple-500/20">
              <div className="text-center py-12 space-y-6">
                <div className="relative mx-auto w-32 h-32">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border-4 border-purple-500/30 border-t-purple-500"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-4 rounded-full border-4 border-green-500/30 border-t-green-500"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <TrendingUp className="w-12 h-12 text-purple-400" />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">AI-Powered Analysis in Progress...</h2>
                  <p className="text-white/70 max-w-2xl mx-auto mb-4">
                    GPT is analyzing your hiring data for bias patterns
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                      className="w-3 h-3 bg-purple-500 rounded-full"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                      className="w-3 h-3 bg-green-500 rounded-full"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                      className="w-3 h-3 bg-blue-500 rounded-full"
                    />
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Step 3: Report Results (shown after analysis completes) */}
        {report && !reportMutation.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Action Bar */}
            <div className="flex items-center justify-between">
              <p className="text-white/60 text-sm">
                Generated {new Date(report.report.generated_at).toLocaleString()}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReport(null)}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Clear Report
              </Button>
            </div>

            {/* Executive Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Card className="glass border-purple-500/20">
                    <div className="flex items-start gap-3">
                      <Award className="w-6 h-6 text-purple-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-white mb-3">Executive Summary</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                            <p className="text-xs text-white/60 mb-1">Total Records</p>
                            <p className="text-2xl font-bold text-white">{report.executive_summary.total_records}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                            <p className="text-xs text-red-400 mb-1">High Risk</p>
                            <p className="text-2xl font-bold text-red-400">{report.executive_summary.high_risk_flags}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                            <p className="text-xs text-yellow-400 mb-1">Medium Risk</p>
                            <p className="text-2xl font-bold text-yellow-400">{report.executive_summary.medium_risk_flags}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                            <p className="text-xs text-cyan-400 mb-1">Integrity Issues</p>
                            <p className="text-2xl font-bold text-cyan-400">{report.executive_summary.integrity_issues}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>

                {/* Disparity Checks */}
                {report.report.disparity_checks && report.report.disparity_checks.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    <Card className="glass border-red-500/20">
                      <div className="flex items-start gap-3 mb-4">
                        <AlertTriangle className="w-6 h-6 text-red-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-white mb-4">Bias Flags</h2>
                          <div className="space-y-3">
                            {report.report.disparity_checks.filter((check: DisparityCheck) => check.flagged).map((check: DisparityCheck, idx: number) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.1 }}
                                className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                              >
                                <div className="flex items-start justify-between gap-3 mb-2">
                                  <h3 className="text-base font-semibold text-white">{check.attribute}</h3>
                                  {getSeverityBadge(check.severity)}
                                </div>
                                <p className="text-sm text-white/70 mb-3 leading-relaxed">{check.message}</p>
                                <div className="p-3 rounded-lg bg-white/5 border-l-2 border-purple-500/50">
                                  <p className="text-xs text-purple-400 font-medium mb-1">Disparity Ratio: {check.disparity_ratio.toFixed(2)}</p>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}

                {/* Integrity Warnings */}
                {report.report.integrity_warnings && report.report.integrity_warnings.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <Card className="glass border-yellow-500/20">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-6 h-6 text-yellow-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-white mb-4">Integrity Warnings</h2>
                          <div className="space-y-2">
                            {report.report.integrity_warnings.map((warning: IntegrityWarning, idx: number) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                                className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20"
                              >
                                <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-white/80 leading-relaxed">{warning.message}</p>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}

                {/* Recommended Actions */}
                {report.report.recommendations && report.report.recommendations.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Card className="glass border-green-500/20">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-6 h-6 text-green-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-white mb-4">Recommended Actions</h2>
                          <ul className="space-y-2">
                            {report.report.recommendations.map((action: string, idx: number) => (
                              <motion.li
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                                className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                              >
                                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-white/80 leading-relaxed">{action}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}
            </motion.div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              Confirm Upload
            </DialogTitle>
            <DialogDescription>
              You are about to upload <span className="font-semibold text-white">{file?.name}</span>.
              This will add all records from the CSV to your database. Continue?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmUpload}
              className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Confirm Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Analysis;
