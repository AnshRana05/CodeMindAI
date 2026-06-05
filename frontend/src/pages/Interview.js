import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHelpCircle, FiCode, FiChevronDown, FiChevronUp, FiStar, FiInbox, FiBarChart2 } from 'react-icons/fi';
import useStore from '../store';
import { generateInterviewQuestions } from '../services/api';
import toast from 'react-hot-toast';

export default function Interview() {
  const { code, language } = useStore();
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedLevel, setExpandedLevel] = useState(null);

  const handleGenerate = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first on the Dashboard');
      return;
    }
    setLoading(true);
    try {
      const result = await generateInterviewQuestions(code, language);
      setQuestions(result);
      toast.success('Questions generated!');
    } catch {
      toast.error('Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const levels = [
    { key: 'beginner', label: 'Beginner', color: 'green', icon: '🌱' },
    { key: 'intermediate', label: 'Intermediate', color: 'orange', icon: '⚡' },
    { key: 'advanced', label: 'Advanced', color: 'red', icon: '🔥' },
  ];

  const totalQuestions = questions
    ? levels.reduce((sum, l) => sum + (questions[l.key]?.length || 0), 0)
    : 0;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3.5 pl-12 lg:pl-6 border-b border-surface-700/50 flex-shrink-0 bg-surface-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-green/15 to-accent-cyan/15 flex items-center justify-center flex-shrink-0">
            <FiHelpCircle className="text-accent-green text-lg" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-100 truncate">Interview Questions</h1>
            <p className="text-xs text-gray-500 truncate">AI-generated questions based on your code</p>
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-gradient btn-gradient-green flex items-center gap-2 text-xs flex-shrink-0"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <FiStar className="text-sm" />
          )}
          {loading ? 'Generating...' : 'Generate Questions'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {!questions ? (
          <div className="empty-state h-64">
            <div className="empty-state-icon">
              <FiInbox className="text-xl text-gray-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">No questions yet</p>
              <p className="text-xs text-gray-600">Generate interview questions based on your code to test your understanding</p>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {/* Summary bar */}
            <div className="card flex items-center gap-4 p-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-green/15 to-accent-cyan/15 flex items-center justify-center">
                <FiBarChart2 className="text-accent-green text-lg" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-200">{totalQuestions} Questions Generated</p>
                <div className="flex gap-3 mt-1">
                  {levels.map((l) => {
                    const count = questions[l.key]?.length || 0;
                    if (count === 0) return null;
                    return (
                      <span key={l.key} className="text-xs text-gray-500">
                        {l.icon} {count} {l.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {levels.map((level) => {
              const qs = questions[level.key] || [];
              if (qs.length === 0) return null;
              const isOpen = expandedLevel === level.key;
              return (
                <motion.div
                  key={level.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedLevel(isOpen ? null : level.key)}
                    className="w-full flex items-center justify-between p-4 hover:bg-surface-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{level.icon}</span>
                      <div>
                        <span className="text-sm font-semibold text-gray-200">{level.label}</span>
                        <span className={`badge ml-2 text-[10px] ${
                          level.color === 'green' ? 'badge-green' :
                          level.color === 'orange' ? 'badge-orange' : 'badge-red'
                        }`}>
                          {qs.length} questions
                        </span>
                      </div>
                    </div>
                    {isOpen ? (
                      <FiChevronUp className="text-gray-500 transition-transform" />
                    ) : (
                      <FiChevronDown className="text-gray-500 transition-transform" />
                    )}
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 space-y-2">
                          {qs.map((q, i) => (
                            <div
                              key={i}
                              className="flex gap-3 p-3 rounded-lg bg-surface-800/50 border border-surface-700/50 hover:border-surface-600/50 transition-all group"
                            >
                              <span className="text-xs font-mono text-gray-500 flex-shrink-0 w-6 text-right mt-0.5">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                              <p className="text-sm text-gray-300 group-hover:text-gray-200 transition-colors">{q}</p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
