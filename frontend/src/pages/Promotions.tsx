import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, TrendingUp, Users, AlertTriangle, BarChart3, Download, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface PromotionSummary {
  total_records: number;
  promoted: number;
  not_promoted: number;
  promotion_rate: number;
  avg_performance_score: number;
  avg_years_in_level: number;
}

interface DisparityCheck {
  attribute: string;
  disparity_ratio: number;
  flagged: boolean;
  severity: string;
  groups: Record<string, { promotion_rate: number; count: number; promoted: number }>;
  message: string;
}

interface BreakdownItem {
  group: string;
  total: number;
  promoted: number;
  promotion_rate: number;
}

export default function Promotions() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [summary, setSummary] = useState<PromotionSummary | null>(null);
  const [disparities, setDisparities] = useState<DisparityCheck[]>([]);
  const [genderBreakdown, setGenderBreakdown] = useState<BreakdownItem[]>([]);
  const [deptBreakdown, setDeptBreakdown] = useState<BreakdownItem[]>([]);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: 'No file selected',
        description: 'Please select a CSV file to upload',
        variant: 'destructive'
      });
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/promotions/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      toast({
        title: 'Upload successful!',
        description: `Imported ${data.total_records} promotion records`
      });

      // Auto-analyze after upload
      await handleAnalyze();
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      // Get analysis
      const analysisRes = await fetch('/api/promotions/analyze', { method: 'POST' });
      if (!analysisRes.ok) throw new Error('Analysis failed');
      const analysisData = await analysisRes.json();

      setSummary(analysisData.summary);
      setDisparities(analysisData.disparity_checks);

      // Get gender breakdown
      const genderRes = await fetch('/api/promotions/breakdown?attribute=gender');
      if (genderRes.ok) {
        const genderData = await genderRes.json();
        setGenderBreakdown(genderData.breakdown);
      }

      // Get department breakdown
      const deptRes = await fetch('/api/promotions/breakdown?attribute=department');
      if (deptRes.ok) {
        const deptData = await deptRes.json();
        setDeptBreakdown(deptData.breakdown);
      }

      toast({
        title: 'Analysis complete!',
        description: 'Promotion bias analysis has been generated'
      });
    } catch (error) {
      toast({
        title: 'Analysis failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive'
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const downloadTemplate = () => {
    const template = `employee_id,employee_name,age,gender,department,current_level,years_in_current_level,years_in_company,performance_score,last_promotion_years_ago,manager_rating,peer_rating,projects_completed,education_level,certifications,promotion_decision,review_date
E001,John Smith,35,Male,Engineering,Senior,3.5,8.0,85,3.5,4,4,12,Bachelor,2,Promoted,2024-01-15
E002,Jane Doe,42,Female,Engineering,Senior,4.0,10.0,82,4.0,4,4,10,Master,3,Not Promoted,2024-01-15
E003,Maria Garcia,38,Female,Sales,Manager,2.5,12.0,88,2.5,5,5,15,Bachelor,1,Promoted,2024-02-10`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'promotion_template.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    toast({
      title: 'Template downloaded',
      description: 'Use this template to format your promotion data'
    });
  };

  const handleReset = async () => {
    if (!confirm('Are you sure you want to delete all promotion records?')) return;

    try {
      const response = await fetch('/api/promotions/reset', { method: 'DELETE' });
      if (!response.ok) throw new Error('Reset failed');

      setSummary(null);
      setDisparities([]);
      setGenderBreakdown([]);
      setDeptBreakdown([]);
      setFile(null);

      toast({
        title: 'Data cleared',
        description: 'All promotion records have been deleted'
      });
    } catch (error) {
      toast({
        title: 'Reset failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-white">Promotion & Appraisal Bias Analysis</h1>
            <p className="text-slate-300 mt-1">Analyze promotion decisions for fairness and equity</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={downloadTemplate} className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700">
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
            {summary && (
              <Button variant="outline" onClick={handleReset} className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Data
              </Button>
            )}
          </div>
        </motion.div>

        {/* Upload Section */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Upload className="w-5 h-5" />
              Upload Promotion Data
            </CardTitle>
            <CardDescription className="text-slate-400">
              Upload a CSV file containing promotion/appraisal records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="flex-1 px-4 py-2 border border-slate-600 bg-slate-900/50 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="bg-gradient-to-r from-cyan-500 to-blue-500"
              >
                {uploading ? 'Uploading...' : 'Upload & Analyze'}
              </Button>
            </div>
            {file && (
              <p className="text-sm text-slate-400 mt-2">
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </CardContent>
        </Card>

        {/* Summary Stats */}
        {summary && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Total Records</p>
                    <p className="text-2xl font-bold text-white">{summary.total_records}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Promoted</p>
                    <p className="text-2xl font-bold text-green-400">{summary.promoted}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Not Promoted</p>
                    <p className="text-2xl font-bold text-red-400">{summary.not_promoted}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-slate-400">Promotion Rate</p>
                  <p className="text-2xl font-bold text-white">{summary.promotion_rate}%</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-slate-400">Avg Performance</p>
                  <p className="text-2xl font-bold text-white">{summary.avg_performance_score}/100</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-slate-400">Avg Years in Role</p>
                  <p className="text-2xl font-bold text-white">{summary.avg_years_in_level}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Disparity Checks */}
        {disparities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <AlertTriangle className="w-5 h-5" />
                  Bias Detection Results
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Four-fifths rule analysis across demographic groups
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {disparities.map((disparity, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg border-2 ${
                        disparity.flagged
                          ? disparity.severity === 'High'
                            ? 'border-red-500 bg-red-500/10'
                            : 'border-yellow-500 bg-yellow-500/10'
                          : 'border-green-500 bg-green-500/10'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-lg capitalize text-white">
                            {disparity.attribute.replace('_', ' ')}
                          </h3>
                          <p className={`text-sm ${
                            disparity.flagged ? 'text-red-300' : 'text-green-300'
                          }`}>
                            {disparity.message}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          disparity.severity === 'High'
                            ? 'bg-red-500/20 text-red-300'
                            : disparity.severity === 'Medium'
                            ? 'bg-yellow-500/20 text-yellow-300'
                            : 'bg-green-500/20 text-green-300'
                        }`}>
                          {disparity.severity}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {Object.entries(disparity.groups).map(([group, data]) => (
                          <div key={group} className="bg-slate-900/50 p-3 rounded border border-slate-700">
                            <p className="text-sm font-medium text-slate-300">{group}</p>
                            <p className="text-xl font-bold text-white">{data.promotion_rate}%</p>
                            <p className="text-xs text-slate-400">
                              {data.promoted}/{data.count} promoted
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Breakdowns */}
        {(genderBreakdown.length > 0 || deptBreakdown.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {genderBreakdown.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <BarChart3 className="w-5 h-5" />
                      Gender Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {genderBreakdown.map((item) => (
                        <div key={item.group}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-slate-200">{item.group}</span>
                            <span className="text-slate-400">
                              {item.promotion_rate}% ({item.promoted}/{item.total})
                            </span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full"
                              style={{ width: `${item.promotion_rate}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {deptBreakdown.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <BarChart3 className="w-5 h-5" />
                      Department Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {deptBreakdown.slice(0, 8).map((item) => (
                        <div key={item.group}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-slate-200">{item.group}</span>
                            <span className="text-slate-400">
                              {item.promotion_rate}% ({item.promoted}/{item.total})
                            </span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                              style={{ width: `${item.promotion_rate}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
