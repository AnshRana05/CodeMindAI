import React, { useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import CodeEditor from '../components/CodeEditor/CodeEditor';
import OutputPanel from '../components/OutputPanel/OutputPanel';
import useStore from '../store';
import { explainCode, saveCode } from '../services/api';
import toast from 'react-hot-toast';
import { FiCode } from 'react-icons/fi';

export default function Dashboard() {
  const { code, language, setOutput, setProcessing, output } = useStore();
  const debounceRef = useRef(null);

  const handleExplain = useCallback(async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }
    if (code.length > 50000) {
      toast.error('Code is too long (max 50,000 characters)');
      return;
    }
    if (code.split('\n').length > 2000) {
      toast.error('Code exceeds maximum 2,000 lines');
      return;
    }
    setProcessing(true);
    try {
      const result = await explainCode(code, language);
      setOutput(result);
      saveCode(code, language, result.explanation).catch(() => {});
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to analyze code. Please try again.');
      setOutput(null);
    } finally {
      setProcessing(false);
    }
  }, [code, language, setOutput, setProcessing]);

  return (
    <motion.div
      className="h-full flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 lg:px-6 py-3.5 pl-12 lg:pl-6 border-b border-surface-700/50 flex-shrink-0 bg-surface-900/50 backdrop-blur-sm relative">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-blue/15 to-accent-purple/15 flex items-center justify-center">
            <FiCode className="text-accent-blue text-lg" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-100">Code Explainer</h1>
            <p className="text-xs text-gray-500">Paste your code below and let AI explain it</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {output && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="badge-green flex items-center gap-1.5"
            >
              <span className="status-dot-active" />
              Analyzed
            </motion.span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 min-h-0 overflow-hidden">
        {/* Editor */}
        <motion.div
          className="flex-1 min-w-0 flex flex-col"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <CodeEditor onExplain={handleExplain} />
        </motion.div>

        {/* Output Panel */}
        <motion.div
          className="w-full lg:w-[500px] lg:min-w-[400px] flex flex-col flex-shrink-0"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <OutputPanel />
        </motion.div>
      </div>
    </motion.div>
  );
}
