import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Shield, 
  Sparkles, 
  TrendingUp,
  Users,
  FileCheck,
  Zap,
  Award,
  Scale,
  Bell,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import GridScanBackground from '@/components/GridScanBackground';

const Hero = () => {
  const features = [
    {
      icon: Shield,
      title: 'Bias Detection',
      description: 'AI-powered algorithms detect subtle patterns of bias across protected attributes',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      icon: TrendingUp,
      title: 'Merit Analysis',
      description: 'Statistical models control for qualifications to reveal hidden disparities',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: Users,
      title: 'Fair Hiring',
      description: 'Actionable insights help build equitable talent acquisition processes',
      gradient: 'from-cyan-500 to-blue-500'
    },
    {
      icon: FileCheck,
      title: 'Compliance Ready',
      description: 'Generate audit-ready reports for regulatory and ethical standards',
      gradient: 'from-orange-500 to-red-500'
    }
  ];

  const stats = [
    { value: '99.7%', label: 'Detection Accuracy' },
    { value: '<2min', label: 'Analysis Time' },
    { value: '8+', label: 'Bias Indicators' },
    { value: '100%', label: 'Privacy Safe' }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Grid Scan Background */}
      <GridScanBackground />
      
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-lg border-b border-cyan-500/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500">
                <Scale className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                  FairLens HR
                </h1>
                <p className="text-xs text-gray-500">Bias Auditor</p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/dashboard" className="text-gray-300 hover:text-cyan-400 font-medium transition-colors">
                Dashboard
              </Link>
              <Link to="/analysis" className="text-gray-300 hover:text-cyan-400 font-medium transition-colors">
                Analysis
              </Link>
              <Link to="/reports" className="text-gray-300 hover:text-cyan-400 font-medium transition-colors">
                Reports
              </Link>
              <Link to="/chat" className="text-gray-300 hover:text-cyan-400 font-medium transition-colors">
                AI Chat
              </Link>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-cyan-500/10 rounded-lg transition-colors relative">
                <Bell className="h-5 w-5 text-gray-300" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-500 rounded-full"></span>
              </button>
              <button className="p-2 hover:bg-cyan-500/10 rounded-lg transition-colors">
                <User className="h-5 w-5 text-gray-300" />
              </button>
              <Link to="/analysis">
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-lg transition-all">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Animated Background Orbs - Subtle overlays */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-20 pt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-500/10 via-purple-500/10 to-cyan-500/10 border border-white/10 mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Sparkles className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium text-white">Ethical AI for Fair Hiring</span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            className="text-6xl md:text-8xl font-bold mb-6 leading-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/80">
              FairLens
            </span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 via-cyan-400 to-purple-400 animate-shimmer">
              Bias Auditor
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            className="text-xl md:text-2xl text-white/60 max-w-3xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Detect, analyze, and eliminate bias in your hiring process with 
            <span className="text-green-400 font-semibold"> explainable AI </span>
            and statistical rigor.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex items-center justify-center gap-4 flex-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <Link to="/analysis">
              <Button
                size="lg"
                className="bg-gradient-to-r from-green-500 to-cyan-500 hover:from-green-600 hover:to-cyan-600 text-white shadow-lg shadow-green-500/25 text-lg h-14 px-8"
              >
                <Zap className="w-5 h-5 mr-2" />
                Start Analyzing
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button
                size="lg"
                variant="outline"
                className="text-lg h-14 px-8 border-white/20 hover:border-white/40 hover:bg-white/5"
              >
                View Dashboard
              </Button>
            </Link>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            {stats.map((stat, idx) => (
              <Card key={idx} className="glass border-white/10 p-6 text-center">
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </Card>
            ))}
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="grid md:grid-cols-2 gap-6 mb-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
        >
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2 + idx * 0.1 }}
            >
              <Card className="glass border-white/10 p-8 hover:border-white/20 transition-all group">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${feature.gradient} bg-opacity-10`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-green-400 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-white/70 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.6 }}
        >
          <Card className="glass border-white/10 p-12 max-w-3xl mx-auto bg-gradient-to-br from-green-500/5 via-purple-500/5 to-cyan-500/5">
            <Award className="w-16 h-16 text-green-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Build a Fairer Future?
            </h2>
            <p className="text-white/70 text-lg mb-8">
              Join forward-thinking organizations using AI to eliminate bias and promote equity.
            </p>
            <Link to="/analysis">
              <Button
                size="lg"
                className="bg-gradient-to-r from-green-500 to-cyan-500 hover:from-green-600 hover:to-cyan-600 text-lg h-14 px-10"
              >
                Get Started Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero;
