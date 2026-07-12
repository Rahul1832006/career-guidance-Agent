import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdAutoAwesome, MdArrowForward, MdCheckCircle } from 'react-icons/md';

const features = [
  { emoji: '🎯', title: 'AI Career Guidance',    desc: 'Get personalized career recommendations powered by Gemini AI.' },
  { emoji: '📊', title: 'Skill Gap Analysis',    desc: 'Know exactly what skills you need to land your dream job.' },
  { emoji: '🗺️', title: 'Learning Roadmaps',     desc: 'Step-by-step plans for 30 days to 1 year to reach your goals.' },
  { emoji: '📄', title: 'Resume Analyzer',       desc: 'AI-powered ATS score and improvement suggestions.' },
  { emoji: '💼', title: 'Job Recommendations',   desc: 'Curated jobs matched to your skills and career goals.' },
  { emoji: '🤖', title: '24/7 AI Chatbot',       desc: 'Ask anything about careers, placements, and skills.' },
];

const Landing = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-dark-950">
    {/* Nav */}
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-100 dark:border-dark-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
            <MdAutoAwesome className="text-white text-lg" />
          </div>
          <span className="font-bold text-gray-900 dark:text-white">Career Guidance Agent</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary btn-sm">Sign In</Link>
          <Link to="/signup" className="btn-primary btn-sm">Get Started</Link>
        </div>
      </div>
    </nav>

    {/* Hero */}
    <section className="max-w-7xl mx-auto px-4 py-20 text-center">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="badge badge-primary text-sm px-4 py-1.5 mb-6 inline-flex">
          🚀 AI-Powered Career Advisor
        </span>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
          Discover Your{' '}
          <span className="gradient-text">Perfect Career Path</span>
          {' '}with AI
        </h1>
        <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10">
          Get personalized career recommendations, skill gap analysis, and learning roadmaps powered by Google Gemini AI. Built for students, by engineers.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/signup" className="btn-primary btn-lg">
            Start For Free <MdArrowForward />
          </Link>
          <Link to="/login" className="btn-secondary btn-lg">
            Sign In
          </Link>
        </div>
        <div className="flex flex-wrap justify-center gap-6 mt-10">
          {['No credit card required', 'AI-powered insights', 'Free forever plan'].map((t) => (
            <div key={t} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <MdCheckCircle className="text-green-500" /> {t}
            </div>
          ))}
        </div>
      </motion.div>
    </section>

    {/* Features */}
    <section className="max-w-7xl mx-auto px-4 pb-20">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Everything you need to launch your career</h2>
        <p className="text-gray-500 dark:text-gray-400">Powered by Gemini AI — completely personalized for you.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={i}
            className="card p-6 hover:shadow-card-lg hover:-translate-y-1 transition-all duration-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="text-4xl mb-4">{f.emoji}</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{f.title}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="bg-gradient-to-r from-primary-600 to-secondary-600 py-16 text-center">
      <h2 className="text-3xl font-bold text-white mb-4">Ready to find your career path?</h2>
      <p className="text-primary-100 mb-8">Join thousands of students who discovered their dream career with AI.</p>
      <Link to="/signup" className="bg-white text-primary-700 font-bold px-8 py-3 rounded-xl hover:bg-primary-50 transition-colors inline-flex items-center gap-2">
        Get Started Free <MdArrowForward />
      </Link>
    </section>

    <footer className="text-center py-6 text-sm text-gray-400 dark:text-gray-500">
      © {new Date().getFullYear()} Career Guidance Agent. All rights reserved.
    </footer>
  </div>
);

export default Landing;
