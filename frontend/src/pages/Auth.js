import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCode, FiUser, FiMail, FiLock, FiLogIn, FiUserPlus, FiEye, FiEyeOff, FiGithub, FiCpu, FiZap, FiShield } from 'react-icons/fi';
import useStore from '../store';
import { login as apiLogin, register as apiRegister } from '../services/api';
import toast from 'react-hot-toast';

function ParticleField() {
  const particles = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 10,
      opacity: Math.random() * 0.4 + 0.1,
    })),
  []);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-accent-blue/20"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [p.opacity, p.opacity * 1.5, p.opacity],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

export default function Auth() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useStore();
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authMode === 'register' && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      if (authMode === 'login') {
        const res = await apiLogin(form.username, form.password);
        login(res.access_token, res.username);
        toast.success('Welcome back!');
      } else {
        const res = await apiRegister(form.username, form.email, form.password);
        login(res.access_token, res.username);
        toast.success('Account created successfully!');
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex overflow-hidden relative">
      <ParticleField />

      {/* Left Panel - Branding */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-accent-blue/8 via-surface-900 to-accent-purple/8"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-accent-blue/8 blur-[120px]" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-accent-purple/8 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-accent-cyan/5 blur-[120px]" />
          <div className="absolute inset-0 bg-grid opacity-30" />
        </div>
        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 rounded-2xl bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 border border-accent-blue/30 flex items-center justify-center mb-8 shadow-lg shadow-accent-blue/10"
          >
            <FiCode className="text-4xl text-accent-blue" />
          </motion.div>
          <h1 className="text-4xl font-bold text-gray-100 mb-3 text-center">
            CodeMind <span className="gradient-text">AI</span>
          </h1>
          <p className="text-gray-500 text-center max-w-md mb-8 text-lg">
            Understand code smarter with AI-powered explanations, visualizations, and interactive learning
          </p>
          <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
            {[
              { icon: FiZap, text: 'AI-Powered Code Analysis', desc: 'Instant explanations' },
              { icon: FiCode, text: 'Line-by-Line Explanations', desc: 'Deep code understanding' },
              { icon: FiShield, text: 'Flowchart Visualizations', desc: 'Visual code maps' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-accent-blue/20 hover:bg-surface-800/70 transition-all duration-300 group"
              >
                <div className="w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center group-hover:bg-accent-blue/20 group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="text-accent-blue" />
                </div>
                <div>
                  <span className="text-sm text-gray-200 font-medium">{feature.text}</span>
                  <p className="text-xs text-gray-500">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Right Panel - Auth Form */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex-1 flex items-center justify-center p-6 relative"
      >
        <div className="w-full max-w-md relative px-0 sm:px-4">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8 lg:hidden"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 border border-accent-blue/30 flex items-center justify-center mx-auto mb-4">
              <FiCode className="text-3xl text-accent-blue" />
            </div>
            <h2 className="text-2xl font-bold text-gray-100">CodeMind AI</h2>
            <p className="text-gray-500 text-sm mt-1">Understand code smarter</p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="card p-8 relative overflow-hidden"
          >
            {/* Subtle accent line */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-blue via-accent-purple to-transparent" />

            {/* Tabs */}
            <div className="flex mb-8 bg-surface-800 rounded-xl p-1 border border-surface-700/60">
              <button
                onClick={() => setAuthMode('login')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  authMode === 'login'
                    ? 'bg-gradient-to-r from-accent-blue/10 to-accent-purple/10 text-accent-blue shadow-sm border border-accent-blue/20'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <FiLogIn className="text-sm" /> Sign In
              </button>
              <button
                onClick={() => setAuthMode('register')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  authMode === 'register'
                    ? 'bg-gradient-to-r from-accent-blue/10 to-accent-purple/10 text-accent-blue shadow-sm border border-accent-blue/20'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <FiUserPlus className="text-sm" /> Register
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={authMode}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Username</label>
                    <div className="relative">
                      <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                      <input
                        type="text"
                        value={form.username}
                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                        placeholder="Enter your username"
                        className="input-field pl-10"
                        required
                        minLength={3}
                      />
                    </div>
                  </div>

                  {authMode === 'register' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Email</label>
                      <div className="relative">
                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="Enter your email"
                          className="input-field pl-10"
                          required
                        />
                      </div>
                    </motion.div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Enter your password"
                        className="input-field pl-10 pr-10"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        {showPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
                      </button>
                    </div>
                  </div>

                  {authMode === 'register' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Confirm Password</label>
                      <div className="relative">
                        <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={form.confirmPassword}
                          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                          placeholder="Confirm your password"
                          className="input-field pl-10"
                          required
                          minLength={6}
                        />
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full flex items-center justify-center gap-2 py-3 mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : authMode === 'login' ? (
                  <FiLogIn className="text-sm" />
                ) : (
                  <FiUserPlus className="text-sm" />
                )}
                {loading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-surface-700" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-surface-900 px-3 text-gray-500">or continue with demo</span>
              </div>
            </div>

            {/* Demo Account Button */}
            <button
              type="button"
              onClick={async () => {
                setLoading(true);
                try {
                  const res = await apiLogin('demo', 'demo123456');
                  login(res.access_token, res.username);
                  toast.success('Welcome to CodeMind AI!');
                  navigate('/dashboard', { replace: true });
                } catch {
                  setForm({ username: 'demo', email: '', password: 'demo123456', confirmPassword: 'demo123456' });
                  setAuthMode('login');
                  toast.error('Demo account not found. Register first or try again.');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-surface-700/60 text-sm text-gray-400 hover:text-gray-300 hover:border-surface-600 hover:bg-surface-800 transition-all"
            >
              <FiCpu className="text-sm" />
              Try Demo Account
            </button>
          </motion.div>

          <p className="text-center text-xs text-gray-600 mt-6">
            By continuing, you agree to CodeMind AI's Terms of Service
          </p>
        </div>
      </motion.div>
    </div>
  );
}
