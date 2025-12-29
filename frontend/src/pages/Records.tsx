import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  CheckCircle2,
  AlertCircle,
  Sparkles,
  GraduationCap,
  Briefcase,
  Award,
  MessageSquare,
  Users,
  Calendar,
  Target
} from 'lucide-react';
import { api, HiringRecord } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const Records = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Partial<HiringRecord>>({
    candidate_id: '',
    role_applied: '',
    skill_score: 50,
    experience_years: 0,
    education_level: 'UG',
    college_tier: 2,
    interview_score: 5,
    gender: 'M',
    age_band: '25-34',
    referral: 'No',
    decision: 'Selected',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.candidate_id?.trim()) {
      newErrors.candidate_id = 'Candidate ID is required';
    }
    if (!formData.role_applied?.trim()) {
      newErrors.role_applied = 'Role is required';
    }
    if (formData.skill_score === undefined || formData.skill_score < 0 || formData.skill_score > 100) {
      newErrors.skill_score = 'Skill score must be between 0-100';
    }
    if (formData.experience_years === undefined || formData.experience_years < 0) {
      newErrors.experience_years = 'Experience must be non-negative';
    }
    if (formData.interview_score === undefined || formData.interview_score < 0 || formData.interview_score > 10) {
      newErrors.interview_score = 'Interview score must be between 0-10';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fix the errors in the form',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSubmitting(true);
      
      await api.createRecord(formData as HiringRecord);
      
      toast({
        title: 'Success!',
        description: 'Hiring record added successfully',
      });
      
      // Reset form
      setFormData({
        candidate_id: '',
        role_applied: '',
        skill_score: 50,
        experience_years: 0,
        education_level: 'UG',
        college_tier: 2,
        interview_score: 5,
        gender: 'M',
        age_band: '25-34',
        referral: 'No',
        decision: 'Selected',
      });
      setErrors({});
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to add record',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-cyan-500/20 border border-white/10">
            <UserPlus className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Add Hiring Record</h1>
            <p className="text-white/60 text-sm">Enter daily hiring decisions to build your fairness dataset</p>
          </div>
        </div>
      </motion.div>

      {/* Info Banner */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="glass border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-purple-500/10">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">What does this form do?</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                This form captures daily hiring decisions. Each record includes candidate qualifications (skill score, experience, education) 
                and demographic information (gender, age, referral status). This data is stored in our database to later audit for potential bias.
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <form onSubmit={handleSubmit}>
          <Card className="glass">
            <div className="space-y-8">
              {/* Basic Info Section */}
              <div>
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
                  <Target className="w-4 h-4 text-purple-400" />
                  <h2 className="text-lg font-semibold text-white">Basic Information</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="candidate_id">
                      Candidate ID <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="candidate_id"
                      value={formData.candidate_id}
                      onChange={(e) => handleChange('candidate_id', e.target.value)}
                      placeholder="e.g., CAND-001"
                      className={errors.candidate_id ? 'border-red-500/50' : ''}
                    />
                    {errors.candidate_id && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.candidate_id}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role_applied">
                      Role Applied <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="role_applied"
                      value={formData.role_applied}
                      onChange={(e) => handleChange('role_applied', e.target.value)}
                      placeholder="e.g., Software Engineer"
                      className={errors.role_applied ? 'border-red-500/50' : ''}
                    />
                    {errors.role_applied && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.role_applied}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Qualifications Section */}
              <div>
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
                  <Award className="w-4 h-4 text-green-400" />
                  <h2 className="text-lg font-semibold text-white">Qualifications</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="skill_score">
                      Skill Score (0-100) <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="skill_score"
                      type="number"
                      value={formData.skill_score}
                      onChange={(e) => handleChange('skill_score', parseInt(e.target.value))}
                      min="0"
                      max="100"
                      className={errors.skill_score ? 'border-red-500/50' : ''}
                    />
                    {errors.skill_score && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.skill_score}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience_years">
                      <Briefcase className="w-3 h-3 inline mr-1" />
                      Experience (Years) <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="experience_years"
                      type="number"
                      value={formData.experience_years}
                      onChange={(e) => handleChange('experience_years', parseFloat(e.target.value))}
                      min="0"
                      step="0.5"
                      className={errors.experience_years ? 'border-red-500/50' : ''}
                    />
                    {errors.experience_years && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.experience_years}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="education_level">
                      <GraduationCap className="w-3 h-3 inline mr-1" />
                      Education Level <span className="text-red-400">*</span>
                    </Label>
                    <select
                      id="education_level"
                      value={formData.education_level}
                      onChange={(e) => handleChange('education_level', e.target.value)}
                      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent backdrop-blur-xl transition-colors"
                    >
                      <option value="UG">Undergraduate (UG)</option>
                      <option value="PG">Postgraduate (PG)</option>
                      <option value="PhD">Doctorate (PhD)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="college_tier">
                      College Tier <span className="text-red-400">*</span>
                    </Label>
                    <select
                      id="college_tier"
                      value={formData.college_tier}
                      onChange={(e) => handleChange('college_tier', parseInt(e.target.value))}
                      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent backdrop-blur-xl transition-colors"
                    >
                      <option value="1">Tier 1 (Top institutions)</option>
                      <option value="2">Tier 2 (Mid-tier)</option>
                      <option value="3">Tier 3 (Other)</option>
                    </select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="interview_score">
                      <MessageSquare className="w-3 h-3 inline mr-1" />
                      Interview Score (0-10) <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="interview_score"
                      type="number"
                      value={formData.interview_score}
                      onChange={(e) => handleChange('interview_score', parseFloat(e.target.value))}
                      min="0"
                      max="10"
                      step="0.1"
                      className={errors.interview_score ? 'border-red-500/50' : ''}
                    />
                    {errors.interview_score && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.interview_score}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Demographics Section */}
              <div>
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-lg font-semibold text-white">Demographics</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gender">
                      Gender <span className="text-red-400">*</span>
                    </Label>
                    <select
                      id="gender"
                      value={formData.gender}
                      onChange={(e) => handleChange('gender', e.target.value)}
                      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent backdrop-blur-xl transition-colors"
                    >
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age_band">
                      <Calendar className="w-3 h-3 inline mr-1" />
                      Age Band <span className="text-red-400">*</span>
                    </Label>
                    <select
                      id="age_band"
                      value={formData.age_band}
                      onChange={(e) => handleChange('age_band', e.target.value)}
                      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent backdrop-blur-xl transition-colors"
                    >
                      <option value="18-24">18-24</option>
                      <option value="25-34">25-34</option>
                      <option value="35-44">35-44</option>
                      <option value="45+">45+</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="referral">
                      Referral <span className="text-red-400">*</span>
                    </Label>
                    <select
                      id="referral"
                      value={formData.referral}
                      onChange={(e) => handleChange('referral', e.target.value)}
                      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent backdrop-blur-xl transition-colors"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="decision">
                      Decision <span className="text-red-400">*</span>
                    </Label>
                    <select
                      id="decision"
                      value={formData.decision}
                      onChange={(e) => handleChange('decision', e.target.value)}
                      className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent backdrop-blur-xl transition-colors"
                    >
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFormData({
                      candidate_id: '',
                      role_applied: '',
                      skill_score: 50,
                      experience_years: 0,
                      education_level: 'UG',
                      college_tier: 2,
                      interview_score: 5,
                      gender: 'M',
                      age_band: '25-34',
                      referral: 'No',
                      decision: 'Selected',
                    });
                    setErrors({});
                  }}
                >
                  Reset Form
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-gradient-to-r from-green-500 to-cyan-500 hover:from-green-600 hover:to-cyan-600"
                >
                  {submitting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Add Record
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </form>
      </motion.div>
    </div>
  );
};

export default Records;
