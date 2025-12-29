import axios from 'axios'

const API_BASE_URL = '/api'

export interface HiringRecord {
  id?: number
  candidate_id: string
  role_applied: string
  skill_score: number
  experience_years: number
  education_level: string
  college_tier: number
  interview_score: number
  gender: string
  age_band: string
  referral: string
  decision: string
  created_at?: string
}

export interface MetricsSummary {
  total_records: number
  selected: number
  rejected: number
  selection_rate: number
  unique_roles: number
}

export interface BreakdownItem {
  group: string
  total: number
  selected: number
  selection_rate: number
}

export interface DisparityCheck {
  attribute: string
  disparity_ratio: number
  flagged: boolean
  severity: string
  groups: Record<string, { selection_rate: number; count: number; selected: number }>
  message: string
}

export interface MeritCheck {
  attribute: string
  bin: string
  max_gap: number
  flagged: boolean
  severity: string
  groups: Record<string, { actual_rate: number; count: number }>
  message: string
  error?: string
}

export interface IntegrityWarning {
  type: string
  field?: string
  message: string
  severity: string
}

export interface GeneratedReport {
  status: string
  report: {
    generated_at: string
    total_records: number
    disparity_checks: DisparityCheck[]
    merit_controlled_checks: MeritCheck[]
    integrity_warnings: IntegrityWarning[]
    recommendations: string[]
  }
  csv_summary: string
  executive_summary: {
    total_records: number
    high_risk_flags: number
    medium_risk_flags: number
    integrity_issues: number
    recommendation_count: number
  }
}

export const api = {
  // Records endpoints
  createRecord: async (record: HiringRecord) => {
    const response = await axios.post(`${API_BASE_URL}/records`, record)
    return response.data
  },

  uploadCSV: async (file: File) => {
    console.log('🌐 API uploadCSV called with:', file.name, file.type, file.size)
    const formData = new FormData()
    formData.append('file', file)
    console.log('📦 FormData created, posting to', `${API_BASE_URL}/records/upload`)
    try {
      const response = await axios.post(`${API_BASE_URL}/records/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      console.log('✅ Response received:', response.status, response.data)
      return response.data
    } catch (error) {
      console.error('❌ API error:', error)
      throw error
    }
  },

  getRecords: async (filters?: {
    role?: string
    start_date?: string
    end_date?: string
    decision?: string
  }) => {
    const params = new URLSearchParams()
    if (filters?.role) params.append('role', filters.role)
    if (filters?.start_date) params.append('start_date', filters.start_date)
    if (filters?.end_date) params.append('end_date', filters.end_date)
    if (filters?.decision) params.append('decision', filters.decision)
    
    const response = await axios.get<HiringRecord[]>(
      `${API_BASE_URL}/records?${params.toString()}`
    )
    return response.data
  },

  // Metrics endpoints
  getSummary: async () => {
    const response = await axios.get<MetricsSummary>(`${API_BASE_URL}/metrics/summary`)
    return response.data
  },

  getBreakdown: async (attribute: string) => {
    const response = await axios.get<{ attribute: string; breakdown: BreakdownItem[] }>(
      `${API_BASE_URL}/metrics/breakdown?attribute=${attribute}`
    )
    return response.data
  },

  // Report endpoint
  generateReport: async () => {
    const response = await axios.post<GeneratedReport>(`${API_BASE_URL}/report/generate`)
    return response.data
  },

  // Reset endpoint
  resetRecords: async () => {
    const response = await axios.delete(`${API_BASE_URL}/records/reset`)
    return response.data
  },

  // List records endpoint
  listRecords: async (limit: number = 100, offset: number = 0) => {
    const response = await axios.get(`${API_BASE_URL}/records/list?limit=${limit}&offset=${offset}`)
    return response.data
  }
}
