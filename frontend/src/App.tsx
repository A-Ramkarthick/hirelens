import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from './components/Layout'
import Hero from './pages/Hero'
import Dashboard from './pages/Dashboard'
import Records from './pages/Records'
import Reports from './pages/Reports'
import Analysis from './pages/Analysis'
import ManualEntry from './pages/ManualEntry'
import ChatPage from './pages/ChatPage'
import CardNavDemo from './pages/CardNavDemo'
import Promotions from './pages/Promotions'
import { Toaster } from './components/ui/toaster'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Hero page without layout */}
          <Route path="/" element={<Hero />} />
          
          {/* Card Nav Demo */}
          <Route path="/card-nav-demo" element={<CardNavDemo />} />
          
          {/* App pages with layout */}
          <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
          <Route path="/analysis" element={<Layout><Analysis /></Layout>} />
          <Route path="/manual-entry" element={<Layout><ManualEntry /></Layout>} />
          <Route path="/records" element={<Layout><Records /></Layout>} />
          <Route path="/reports" element={<Layout><Reports /></Layout>} />
          <Route path="/chat" element={<Layout><ChatPage /></Layout>} />
          <Route path="/promotions" element={<Layout><Promotions /></Layout>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </Router>
    </QueryClientProvider>
  )
}

export default App
