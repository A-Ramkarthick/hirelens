import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload as UploadIcon, 
  FileText,
  CheckCircle2,
  AlertTriangle,
  Download,
  X,
  FileSpreadsheet,
  Info
} from 'lucide-react';
import { api } from '../services/api';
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

const Upload = () => {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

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
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setShowConfirmDialog(true);
  };

  const confirmUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setShowConfirmDialog(false);
      
      const result = await api.uploadCSV(file);
      
      setUploadResult(result);
      toast({
        title: 'Success!',
        description: result.message || 'Records uploaded successfully',
      });
      
      setFile(null);
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.response?.data?.detail || 'Failed to upload CSV',
        variant: 'destructive',
      });
      setUploadResult(error.response?.data);
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleCSV = () => {
    const sampleData = `candidate_id,role_applied,skill_score,experience_years,education_level,college_tier,interview_score,gender,age_band,referral,decision,created_at
CAND-001,Software Engineer,85,5,PG,1,8.5,M,25-34,Yes,Selected,2024-01-15T10:30:00
CAND-002,Data Analyst,72,3,UG,2,7.2,F,25-34,No,Selected,2024-01-15T11:00:00
CAND-003,Product Manager,90,8,PG,1,9.0,F,35-44,Yes,Selected,2024-01-15T14:30:00
CAND-004,Software Engineer,65,2,UG,3,6.5,M,18-24,No,Rejected,2024-01-15T15:00:00
CAND-005,Data Analyst,78,4,PG,2,7.8,Other,25-34,No,Selected,2024-01-16T09:30:00
CAND-006,Software Engineer,70,3,UG,2,7.0,F,25-34,Yes,Rejected,2024-01-16T10:00:00
CAND-007,Product Manager,82,6,PG,1,8.2,M,35-44,No,Selected,2024-01-16T11:30:00
CAND-008,Data Analyst,68,2,UG,3,6.8,F,18-24,No,Rejected,2024-01-16T14:00:00
CAND-009,Software Engineer,88,7,PhD,1,8.8,M,35-44,Yes,Selected,2024-01-17T09:00:00
CAND-010,Product Manager,75,5,PG,2,7.5,F,25-34,No,Rejected,2024-01-17T10:30:00`;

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-white/10">
              <FileSpreadsheet className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Upload CSV</h1>
              <p className="text-white/60 text-sm">Bulk import hiring records from a CSV file</p>
            </div>
          </div>
          <Button variant="outline" onClick={downloadSampleCSV}>
            <Download className="w-4 h-4 mr-2" />
            Download Sample
          </Button>
        </div>
      </motion.div>

      {/* Info Banner */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="glass border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-cyan-500/10">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">CSV Format Requirements</h3>
              <ul className="text-xs text-white/70 space-y-1">
                <li>• Must include columns: candidate_id, role_applied, skill_score, experience_years, education_level, college_tier, interview_score, gender, age_band, referral, decision</li>
                <li>• Dates should be in ISO format (YYYY-MM-DDTHH:MM:SS)</li>
                <li>• Download sample CSV to see the exact format</li>
              </ul>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Upload Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="glass">
          <div
            className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-all ${
              dragActive
                ? 'border-purple-500 bg-purple-500/10'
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
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-center gap-3 p-4 rounded-lg bg-white/5 border border-white/10 max-w-md mx-auto">
                  <FileText className="w-8 h-8 text-green-400" />
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-white">{file.name}</p>
                    <p className="text-xs text-white/60">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="p-1 hover:bg-white/10 rounded transition-colors"
                  >
                    <X className="w-4 h-4 text-white/60" />
                  </button>
                </div>
                
                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                >
                  {uploading ? (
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
                      Upload CSV
                    </>
                  )}
                </Button>
              </motion.div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
                  <FileSpreadsheet className="w-8 h-8 text-purple-400" />
                </div>
                <div>
                  <p className="text-white text-base mb-1">
                    Drag and drop your CSV file here
                  </p>
                  <p className="text-white/50 text-sm">or</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => document.getElementById('csv-upload')?.click()}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Browse Files
                </Button>
              </div>
            )}
          </div>
        </Card>
      </motion.div>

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
                <h3 className="text-base font-semibold text-white mb-2">Upload Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Total Records:</span>
                    <Badge>{uploadResult.total_records || 0}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Successfully Added:</span>
                    <Badge variant="default">{uploadResult.successful || 0}</Badge>
                  </div>
                  {uploadResult.failed > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Failed:</span>
                      <Badge variant="destructive">{uploadResult.failed}</Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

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

export default Upload;
