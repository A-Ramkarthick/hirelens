import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Download, 
  Trash2,
  FileSpreadsheet,
  Save,
  Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { api } from '../services/api';

interface CandidateRecord {
  id: string;
  candidate_name: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  role_applied: string;
  department: string;
  years_of_experience: number;
  education_level: string;
  college_name: string;
  college_tier: number;
  major: string;
  technical_skills_score: number;
  communication_score: number;
  problem_solving_score: number;
  cultural_fit_score: number;
  overall_interview_score: number;
  referral_source: string;
  previous_company: string;
  current_salary: number | null;
  expected_salary: number;
  interviewer_name: string;
  interview_date: string;
  decision: string;
  decision_notes: string;
}

const ManualEntry = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [records, setRecords] = useState<CandidateRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<Partial<CandidateRecord>>({
    candidate_name: '',
    age: 25,
    gender: 'Male',
    email: '',
    phone: '',
    role_applied: '',
    department: 'Engineering',
    years_of_experience: 0,
    education_level: 'Bachelor',
    college_name: '',
    college_tier: 1,
    major: '',
    technical_skills_score: 50,
    communication_score: 50,
    problem_solving_score: 50,
    cultural_fit_score: 50,
    overall_interview_score: 5.0,
    referral_source: 'Company Website',
    previous_company: '',
    current_salary: null,
    expected_salary: 0,
    interviewer_name: '',
    interview_date: new Date().toISOString().split('T')[0],
    decision: 'Selected',
    decision_notes: ''
  });

  const uploadMutation = useMutation({
    mutationFn: (csvContent: string) => {
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const file = new File([blob], 'manual_entries.csv', { type: 'text/csv' });
      return api.uploadCSV(file);
    },
    onSuccess: () => {
      toast({
        title: 'Success!',
        description: `${records.length} records uploaded successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      setRecords([]);
    },
    onError: (error: any) => {
      toast({
        title: 'Upload Failed',
        description: error.response?.data?.detail || 'Failed to upload records',
        variant: 'destructive',
      });
    },
  });

  const addRecord = () => {
    if (!currentRecord.candidate_name || !currentRecord.email) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in at least name and email',
        variant: 'destructive',
      });
      return;
    }

    const newRecord: CandidateRecord = {
      ...currentRecord as CandidateRecord,
      id: Date.now().toString(),
    };

    setRecords([...records, newRecord]);
    toast({
      title: 'Record Added',
      description: `${currentRecord.candidate_name} added to queue`,
    });

    // Reset form
    setCurrentRecord({
      ...currentRecord,
      candidate_name: '',
      email: '',
      phone: '',
      role_applied: '',
      college_name: '',
      major: '',
      previous_company: '',
      decision_notes: '',
    });
  };

  const removeRecord = (id: string) => {
    setRecords(records.filter(r => r.id !== id));
  };

  const downloadExcel = () => {
    if (records.length === 0) {
      toast({
        title: 'No Records',
        description: 'Add some records first before downloading',
        variant: 'destructive',
      });
      return;
    }

    const headers = [
      'candidate_name', 'age', 'gender', 'email', 'phone', 'role_applied',
      'department', 'years_of_experience', 'education_level', 'college_name',
      'college_tier', 'major', 'technical_skills_score', 'communication_score',
      'problem_solving_score', 'cultural_fit_score', 'overall_interview_score',
      'referral_source', 'previous_company', 'current_salary', 'expected_salary',
      'interviewer_name', 'interview_date', 'decision', 'decision_notes'
    ];

    const csvContent = [
      headers.join(','),
      ...records.map(record => 
        headers.map(header => {
          const value = record[header as keyof CandidateRecord];
          // Escape values with commas
          if (typeof value === 'string' && value.includes(',')) {
            return `"${value}"`;
          }
          return value ?? '';
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hiring_records_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: 'Downloaded!',
      description: `${records.length} records saved as CSV`,
    });
  };

  const uploadRecords = () => {
    if (records.length === 0) {
      toast({
        title: 'No Records',
        description: 'Add some records first before uploading',
        variant: 'destructive',
      });
      return;
    }

    const headers = [
      'candidate_name', 'age', 'gender', 'email', 'phone', 'role_applied',
      'department', 'years_of_experience', 'education_level', 'college_name',
      'college_tier', 'major', 'technical_skills_score', 'communication_score',
      'problem_solving_score', 'cultural_fit_score', 'overall_interview_score',
      'referral_source', 'previous_company', 'current_salary', 'expected_salary',
      'interviewer_name', 'interview_date', 'decision', 'decision_notes'
    ];

    const csvContent = [
      headers.join(','),
      ...records.map(record => 
        headers.map(header => {
          const value = record[header as keyof CandidateRecord];
          if (typeof value === 'string' && value.includes(',')) {
            return `"${value}"`;
          }
          return value ?? '';
        }).join(',')
      )
    ].join('\n');

    uploadMutation.mutate(csvContent);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-white/10">
              <FileSpreadsheet className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Manual Data Entry</h1>
              <p className="text-white/60 text-sm">Create hiring records manually and export as CSV</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={downloadExcel}
              disabled={records.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Download CSV ({records.length})
            </Button>
            <Button 
              onClick={uploadRecords}
              disabled={records.length === 0 || uploadMutation.isPending}
              className="bg-gradient-to-r from-purple-500 to-cyan-500"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload to System
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Entry Form */}
        <Card className="glass p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Add Candidate</h3>
          
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {/* Personal Info */}
            <div>
              <label className="text-sm text-white/70 block mb-1">Candidate Name *</label>
              <input
                type="text"
                value={currentRecord.candidate_name}
                onChange={(e) => setCurrentRecord({ ...currentRecord, candidate_name: e.target.value })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                placeholder="John Doe"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Age</label>
                <input
                  type="number"
                  value={currentRecord.age}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, age: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Gender</label>
                <select
                  value={currentRecord.gender}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, gender: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm text-white/70 block mb-1">Email *</label>
              <input
                type="email"
                value={currentRecord.email}
                onChange={(e) => setCurrentRecord({ ...currentRecord, email: e.target.value })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="text-sm text-white/70 block mb-1">Phone</label>
              <input
                type="tel"
                value={currentRecord.phone}
                onChange={(e) => setCurrentRecord({ ...currentRecord, phone: e.target.value })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                placeholder="+1-555-0101"
              />
            </div>

            {/* Role Info */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Role Applied</label>
                <input
                  type="text"
                  value={currentRecord.role_applied}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, role_applied: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="Software Engineer"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Department</label>
                <select
                  value={currentRecord.department}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, department: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Product">Product</option>
                  <option value="Analytics">Analytics</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm text-white/70 block mb-1">Years of Experience</label>
              <input
                type="number"
                step="0.1"
                value={currentRecord.years_of_experience}
                onChange={(e) => setCurrentRecord({ ...currentRecord, years_of_experience: parseFloat(e.target.value) })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
              />
            </div>

            {/* Education */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Education Level</label>
                <select
                  value={currentRecord.education_level}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, education_level: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                >
                  <option value="High School">High School</option>
                  <option value="Bachelor">Bachelor</option>
                  <option value="Master">Master</option>
                  <option value="PhD">PhD</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">College Tier</label>
                <select
                  value={currentRecord.college_tier}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, college_tier: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                >
                  <option value={1}>Tier 1 (Elite)</option>
                  <option value={2}>Tier 2 (Good)</option>
                  <option value={3}>Tier 3 (Average)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">College Name</label>
                <input
                  type="text"
                  value={currentRecord.college_name}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, college_name: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="MIT"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Major</label>
                <input
                  type="text"
                  value={currentRecord.major}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, major: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="Computer Science"
                />
              </div>
            </div>

            {/* Scores */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Technical Skills (0-100)</label>
                <input
                  type="number"
                  value={currentRecord.technical_skills_score}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, technical_skills_score: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Communication (0-100)</label>
                <input
                  type="number"
                  value={currentRecord.communication_score}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, communication_score: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  min="0"
                  max="100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Problem Solving (0-100)</label>
                <input
                  type="number"
                  value={currentRecord.problem_solving_score}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, problem_solving_score: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Cultural Fit (0-100)</label>
                <input
                  type="number"
                  value={currentRecord.cultural_fit_score}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, cultural_fit_score: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  min="0"
                  max="100"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-white/70 block mb-1">Overall Interview Score (0-10)</label>
              <input
                type="number"
                step="0.1"
                value={currentRecord.overall_interview_score}
                onChange={(e) => setCurrentRecord({ ...currentRecord, overall_interview_score: parseFloat(e.target.value) })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                min="0"
                max="10"
              />
            </div>

            {/* Other Info */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Referral Source</label>
                <select
                  value={currentRecord.referral_source}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, referral_source: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Company Website">Company Website</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Referral">Referral</option>
                  <option value="Job Fair">Job Fair</option>
                  <option value="Recruiting Agency">Recruiting Agency</option>
                  <option value="Campus Placement">Campus Placement</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Previous Company</label>
                <input
                  type="text"
                  value={currentRecord.previous_company}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, previous_company: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="Google"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Current Salary</label>
                <input
                  type="number"
                  value={currentRecord.current_salary || ''}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, current_salary: e.target.value ? parseInt(e.target.value) : null })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="80000"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Expected Salary</label>
                <input
                  type="number"
                  value={currentRecord.expected_salary}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, expected_salary: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="100000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-white/70 block mb-1">Interviewer Name</label>
                <input
                  type="text"
                  value={currentRecord.interviewer_name}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, interviewer_name: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                  placeholder="Sarah Johnson"
                />
              </div>
              <div>
                <label className="text-sm text-white/70 block mb-1">Interview Date</label>
                <input
                  type="date"
                  value={currentRecord.interview_date}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, interview_date: e.target.value })}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-white/70 block mb-1">Decision</label>
              <select
                value={currentRecord.decision}
                onChange={(e) => setCurrentRecord({ ...currentRecord, decision: e.target.value })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
              >
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-white/70 block mb-1">Decision Notes</label>
              <textarea
                value={currentRecord.decision_notes}
                onChange={(e) => setCurrentRecord({ ...currentRecord, decision_notes: e.target.value })}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white min-h-[80px]"
                placeholder="Optional notes about the decision..."
              />
            </div>

            <Button 
              onClick={addRecord}
              className="w-full bg-gradient-to-r from-green-500 to-blue-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add to Queue
            </Button>
          </div>
        </Card>

        {/* Records Preview */}
        <Card className="glass p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Records Queue ({records.length})
          </h3>
          
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
            {records.length === 0 ? (
              <div className="text-center py-12 text-white/40">
                <FileSpreadsheet className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No records yet. Add candidates using the form.</p>
              </div>
            ) : (
              records.map((record) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-white/5 border border-white/10 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium">{record.candidate_name}</h4>
                      <p className="text-xs text-white/60 mt-1">
                        {record.role_applied} • {record.department}
                      </p>
                      <p className="text-xs text-white/40 mt-1">
                        Age: {record.age} • {record.gender} • {record.education_level}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <span className="text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-300">
                          Tech: {record.technical_skills_score}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-purple-500/20 text-purple-300">
                          Score: {record.overall_interview_score}/10
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          record.decision === 'Selected' 
                            ? 'bg-green-500/20 text-green-300'
                            : record.decision === 'Rejected'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-yellow-500/20 text-yellow-300'
                        }`}>
                          {record.decision}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeRecord(record.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ManualEntry;
