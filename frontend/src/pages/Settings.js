import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSettings, FiUser, FiMail, FiLock, FiGlobe, FiLogIn, FiUserPlus, FiLogOut, FiShield, FiCpu, FiVolume2 } from 'react-icons/fi';
import useStore from '../store';
import { login as apiLogin, register as apiRegister } from '../services/api';
import toast from 'react-hot-toast';

export default function Settings() {
  const { isAuthenticated, username, login, logout } = useStore();
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (authMode === 'login') {
        const res = await apiLogin(form.username, form.password);
        login(res.access_token, res.username);
        toast.success('Welcome back!');
      } else {
        const res = await apiRegister(form.username, form.email, form.password);
        login(res.access_token, res.username);
        toast.success('Account created!');
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3.5 pl-12 lg:pl-6 border-b border-surface-700/50 flex-shrink-0 bg-surface-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-orange/15 to-accent-yellow/15 flex items-center justify-center flex-shrink-0">
            <FiSettings className="text-accent-orange text-lg" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-100 truncate">Settings</h1>
            <p className="text-xs text-gray-500 truncate">Manage your account and preferences</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Account */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-blue to-accent-purple" />
            <h2 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <FiUser className="text-accent-blue" /> Account
            </h2>
            {isAuthenticated ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-lg font-bold text-white shadow-md">
                    {username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-200">{username}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <span className="status-dot-active" />
                      Signed in
                    </p>
                  </div>
                  <button onClick={logout} className="btn-ghost flex items-center gap-2 text-xs">
                    <FiLogOut className="text-sm" /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex gap-2 mb-4 bg-surface-800/50 rounded-lg p-1 w-fit border border-surface-700/50">
                  <button
                    onClick={() => setAuthMode('login')}
                    className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                      authMode === 'login'
                        ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    <FiLogIn className="inline mr-1.5 text-xs" /> Sign In
                  </button>
                  <button
                    onClick={() => setAuthMode('register')}
                    className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                      authMode === 'register'
                        ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    <FiUserPlus className="inline mr-1.5 text-xs" /> Register
                  </button>
                </div>
                <form onSubmit={handleAuth} className="space-y-3">
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                    <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Username" className="input-field pl-10" required minLength={3} />
                  </div>
                  {authMode === 'register' && (
                    <div className="relative">
                      <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="input-field pl-10" required />
                    </div>
                  )}
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                    <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" className="input-field pl-10" required minLength={6} />
                  </div>
                  <button type="submit" disabled={loading} className="btn-gradient w-full flex items-center justify-center gap-2 text-xs py-2.5">
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : authMode === 'login' ? (
                      <FiLogIn className="text-sm" />
                    ) : (
                      <FiUserPlus className="text-sm" />
                    )}
                    {authMode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>
              </div>
            )}
          </motion.div>

          {/* Preferences */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-green to-accent-cyan" />
            <h2 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <FiSettings className="text-accent-green" /> Preferences
            </h2>
            <div className="space-y-4">
              {[
                { icon: FiGlobe, label: 'Default Language', desc: 'Programming language for new snippets', options: ['Python', 'JavaScript', 'Java', 'C++'] },
                { icon: FiCpu, label: 'AI Provider', desc: 'Choose AI backend', options: ['Gemini (Default)', 'OpenAI'] },
                { icon: FiVolume2, label: 'Speech Rate', desc: 'Voice explanation speed', range: true },
              ].map((pref, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-surface-800/30 border border-surface-700/30 hover:border-surface-600/50 transition-all">
                  <div className="flex items-center gap-3">
                    <pref.icon className="text-accent-blue text-sm flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-300">{pref.label}</p>
                      <p className="text-xs text-gray-500">{pref.desc}</p>
                    </div>
                  </div>
                  {pref.range ? (
                    <input type="range" min="0.5" max="2" step="0.1" defaultValue="1" className="w-28 accent-accent-blue cursor-pointer" />
                  ) : (
                    <select className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-gray-300 cursor-pointer hover:border-surface-600 transition-all">
                      {pref.options.map((o) => (
                        <option key={o} className="bg-surface-800">{o}</option>
                      ))}
                    </select>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* About */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-purple to-accent-pink" />
            <h2 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <FiShield className="text-accent-purple" /> About
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-800/50 border border-surface-700/50">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple/20 to-accent-pink/20 flex items-center justify-center">
                  <FiCpu className="text-accent-purple text-lg" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-200">CodeMind AI <span className="badge-purple text-[10px] ml-1">v1.0.0</span></p>
                  <p className="text-xs text-gray-500">"Understand Code Smarter with AI"</p>
                </div>
              </div>
              <p className="text-xs text-gray-600">Built with React, FastAPI, and Google Gemini AI</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
