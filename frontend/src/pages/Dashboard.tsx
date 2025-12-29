import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, MetricsSummary, BreakdownItem } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import { Users, UserCheck, UserX, TrendingUp, Database, AlertTriangle, FileText, ChevronRight, Trash2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MetricCardSkeleton, ChartSkeleton } from '@/components/LoadingStates'
import { EmptyState } from '@/components/EmptyState'
import { Link } from 'react-router-dom'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'

const Dashboard = () => {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [showResetDialog, setShowResetDialog] = useState(false)

  const { data: summary, isLoading: summaryLoading, error: summaryError } = useQuery({
    queryKey: ['summary'],
    queryFn: api.getSummary,
  })

  const resetMutation = useMutation({
    mutationFn: api.resetRecords,
    onSuccess: (data) => {
      toast({
        title: 'Success!',
        description: `Deleted ${data.records_deleted} records`,
      })
      queryClient.invalidateQueries({ queryKey: ['summary'] })
      queryClient.invalidateQueries({ queryKey: ['breakdown'] })
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to reset records',
        variant: 'destructive',
      })
    },
  })

  const { data: genderData, isLoading: genderLoading } = useQuery({
    queryKey: ['breakdown', 'gender'],
    queryFn: () => api.getBreakdown('gender'),
    enabled: !!summary && summary.total_records > 0,
  })

  const { data: ageData, isLoading: ageLoading } = useQuery({
    queryKey: ['breakdown', 'age_band'],
    queryFn: () => api.getBreakdown('age_band'),
    enabled: !!summary && summary.total_records > 0,
  })

  const loading = summaryLoading || genderLoading || ageLoading
  const genderBreakdown = genderData?.breakdown || []
  const ageBreakdown = ageData?.breakdown || []

  console.log('Dashboard state:', { summary, loading, summaryError })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="mb-8">
          <div className="h-10 w-64 skeleton rounded-lg mb-2" />
          <div className="h-5 w-96 skeleton rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    )
  }

  if (!summary || summary.total_records === 0) {
    return (
      <EmptyState
        icon={Database}
        title="No hiring data yet"
        description="Start by adding hiring records or upload a CSV file to see insights and analytics"
        action={
          <div className="flex gap-3">
            <Link to="/analysis">
              <Button>
                <FileText className="h-4 w-4 mr-2" />
                Upload & Analyze
              </Button>
            </Link>
            <Link to="/records">
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                View Records
              </Button>
            </Link>
          </div>
        }
      />
    )
  }

  const metrics = [
    {
      title: 'Total Records',
      value: summary.total_records,
      icon: Database,
      gradient: 'from-blue-500 to-cyan-500',
      description: 'All hiring decisions tracked',
    },
    {
      title: 'Selected',
      value: summary.selected,
      icon: UserCheck,
      gradient: 'from-green-500 to-emerald-500',
      description: 'Candidates hired',
    },
    {
      title: 'Rejected',
      value: summary.rejected,
      icon: UserX,
      gradient: 'from-red-500 to-pink-500',
      description: 'Candidates not selected',
    },
    {
      title: 'Selection Rate',
      value: `${summary.selection_rate}%`,
      icon: TrendingUp,
      gradient: 'from-purple-500 to-pink-500',
      description: 'Overall hiring rate',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Dashboard Overview</h1>
          <p className="text-gray-600">Real-time insights into your hiring decisions and fairness metrics</p>
        </div>
        <Button 
          variant="destructive" 
          onClick={() => setShowResetDialog(true)}
          className="gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Reset All Data
        </Button>
      </motion.div>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all hiring records and metrics data from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetMutation.mutate()
                setShowResetDialog(false)
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete All Records
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Metric Cards - Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon
          return (
            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-hover group">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${metric.gradient} shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{metric.title}</p>
                  <p className="text-3xl font-bold mb-2">{metric.value}</p>
                  <p className="text-xs text-muted-foreground">{metric.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="glass">
            <CardHeader>
              <CardTitle>Selection Rate by Gender</CardTitle>
              <CardDescription>Compare selection rates across gender groups</CardDescription>
            </CardHeader>
            <CardContent>
              {genderBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={genderBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis 
                      dataKey="group" 
                      stroke="rgba(255,255,255,0.5)"
                      tick={{ fill: 'rgba(255,255,255,0.7)' }}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.5)"
                      tick={{ fill: 'rgba(255,255,255,0.7)' }}
                      label={{ 
                        value: 'Selection Rate (%)', 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { fill: 'rgba(255,255,255,0.7)' }
                      }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(17, 24, 39, 0.95)', 
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        backdropFilter: 'blur(12px)'
                      }}
                    />
                    <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
                    <Bar 
                      dataKey="selection_rate" 
                      fill="url(#gradient1)" 
                      name="Selection Rate (%)"
                      radius={[8, 8, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="gradient1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.8}/>
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.3}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState
                  icon={AlertTriangle}
                  title="No data"
                  description="Insufficient gender data for visualization"
                  className="py-8"
                />
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Age Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="glass">
            <CardHeader>
              <CardTitle>Selection Rate by Age Band</CardTitle>
              <CardDescription>Analyze hiring patterns across age groups</CardDescription>
            </CardHeader>
            <CardContent>
              {ageBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ageBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis 
                      dataKey="group" 
                      stroke="rgba(255,255,255,0.5)"
                      tick={{ fill: 'rgba(255,255,255,0.7)' }}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.5)"
                      tick={{ fill: 'rgba(255,255,255,0.7)' }}
                      label={{ 
                        value: 'Selection Rate (%)', 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { fill: 'rgba(255,255,255,0.7)' }
                      }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(17, 24, 39, 0.95)', 
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        backdropFilter: 'blur(12px)'
                      }}
                    />
                    <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
                    <Bar 
                      dataKey="selection_rate" 
                      fill="url(#gradient2)" 
                      name="Selection Rate (%)"
                      radius={[8, 8, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="gradient2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8}/>
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.3}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState
                  icon={AlertTriangle}
                  title="No data"
                  description="Insufficient age data for visualization"
                  className="py-8"
                />
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Risk Heatmap Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card className="glass">
          <CardHeader>
            <CardTitle>Selection Rate Heatmap</CardTitle>
            <CardDescription>Detailed breakdown of selection rates by demographic group</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Group
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Selected
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Selection Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {genderBreakdown.map((item, idx) => (
                    <motion.tr
                      key={`gender-${item.group}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8 + idx * 0.05 }}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        Gender
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {item.group}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {item.total}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {item.selected}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={
                          item.selection_rate >= 50 ? 'low' :
                          item.selection_rate >= 30 ? 'medium' : 'high'
                        }>
                          {item.selection_rate}%
                        </Badge>
                      </td>
                    </motion.tr>
                  ))}
                  {ageBreakdown.map((item, idx) => (
                    <motion.tr
                      key={`age-${item.group}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.9 + idx * 0.05 }}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        Age Band
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {item.group}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {item.total}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {item.selected}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={
                          item.selection_rate >= 50 ? 'low' :
                          item.selection_rate >= 30 ? 'medium' : 'high'
                        }>
                          {item.selection_rate}%
                        </Badge>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1 }}
      >
        <Card className="glass border-primary/20 bg-gradient-to-r from-green-500/10 via-purple-500/10 to-cyan-500/10">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold mb-2 text-gradient">Ready to audit for bias?</h3>
                <p className="text-muted-foreground">Generate a comprehensive fairness report with actionable insights</p>
              </div>
              <Link to="/reports">
                <Button size="lg" className="group">
                  Generate Report
                  <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

export default Dashboard
