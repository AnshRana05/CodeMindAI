import React, { useCallback, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import { FiPlay, FiTrash2, FiCopy, FiChevronDown, FiRefreshCw, FiWifi } from 'react-icons/fi';
import useStore from '../../store';
import { detectLanguage } from '../../services/api';

const LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
  { id: 'c', label: 'C' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'swift', label: 'Swift' },
  { id: 'kotlin', label: 'Kotlin' },
  { id: 'php', label: 'PHP' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'sql', label: 'SQL' },
  { id: 'bash', label: 'Bash' },
];

const THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8b949e' },
    { token: 'keyword', foreground: 'ff7b72' },
    { token: 'string', foreground: 'a5d6ff' },
    { token: 'number', foreground: '79c0ff' },
    { token: 'function', foreground: 'd2a8ff' },
    { token: 'type', foreground: 'ffa657' },
    { token: 'variable', foreground: 'e6edf3' },
    { token: 'operator', foreground: 'ff7b72' },
  ],
  colors: {
    'editor.background': '#161b22',
    'editor.foreground': '#e6edf3',
    'editor.lineHighlightBackground': '#1c2128',
    'editor.selectionBackground': '#264f78',
    'editor.inactiveSelectionBackground': '#264f7855',
    'editorCursor.foreground': '#58a6ff',
    'editorLineNumber.foreground': '#484f58',
    'editorLineNumber.activeForeground': '#8b949e',
    'editor.selectionHighlightBackground': '#264f7833',
    'editorBracketMatch.background': '#264f7844',
    'editorBracketMatch.border': '#58a6ff44',
    'editorGutter.background': '#161b22',
    'editorWidget.background': '#21262d',
    'editorWidget.border': '#30363d',
    'input.background': '#161b22',
    'input.border': '#30363d',
    'input.foreground': '#e6edf3',
    'list.activeSelectionBackground': '#1f2937',
    'list.hoverBackground': '#1c2128',
  },
};

export default function CodeEditor({ onExplain }) {
  const { code, setCode, language, setLanguage, isProcessing } = useStore();
  const editorRef = useRef(null);
  const [cursorPos, setCursorPos] = useState({ lineNumber: 1, column: 1 });
  const [detectMsg, setDetectMsg] = useState('');
  const detectTimerRef = useRef(null);

  const doDetectLanguage = useCallback(async (value) => {
    if (!value || !value.trim()) return;
    try {
      const result = await detectLanguage(value);
      if (result && result.language) {
        const found = LANGUAGES.find(l => l.id === result.language);
        if (found) {
          setLanguage(result.language);
          setDetectMsg(`Detected: ${found.label}`);
          setTimeout(() => setDetectMsg(''), 3000);
        }
      }
    } catch {
      // auto-detect failed silently, keep current selection
    }
  }, [setLanguage]);

  const handleChange = useCallback((value) => {
    const newCode = value || '';
    setCode(newCode);
    if (detectTimerRef.current) clearTimeout(detectTimerRef.current);
    detectTimerRef.current = setTimeout(() => doDetectLanguage(newCode), 800);
  }, [setCode, doDetectLanguage]);

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
    setCursorPos(editor.getPosition() || { lineNumber: 1, column: 1 });
    editor.onDidChangeCursorPosition((e) => {
      setCursorPos(e.position);
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  const handleClear = () => {
    setCode('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-gradient h-full flex flex-col"
    >
      {/* Header */}
      <div className="panel-header flex-shrink-0 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-surface-800/80 rounded-lg px-3 py-1.5 border border-surface-700/60 group hover:border-accent-blue/30 transition-all">
            <FiChevronDown className="text-xs text-gray-500 group-hover:text-accent-blue transition-colors" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-sm text-gray-300 font-medium border-none outline-none cursor-pointer appearance-none pr-2"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id} className="bg-surface-800 text-gray-200">
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div className="w-px h-4 bg-surface-700/50" />
          <span className="text-xs font-mono text-accent-blue/80">{language.toUpperCase()}</span>
          {detectMsg && (
            <motion.span
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] text-accent-green flex items-center gap-1"
            >
              <FiWifi className="text-[10px]" /> {detectMsg}
            </motion.span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={handleCopy} className="btn-ghost p-2" title="Copy code">
            <FiCopy className="text-sm" />
          </button>
          <button onClick={handleClear} className="btn-ghost p-2" title="Clear">
            <FiTrash2 className="text-sm" />
          </button>
          <div className="w-px h-5 bg-surface-700/50 mx-1" />
          <button
            onClick={() => {
              if (!code.trim()) {
                return;
              }
              onExplain();
            }}
            disabled={isProcessing || !code.trim()}
            className="btn-gradient flex items-center gap-2 text-xs px-4 py-2"
          >
            {isProcessing ? (
              <FiRefreshCw className="text-sm animate-spin" />
            ) : (
              <FiPlay className="text-sm" />
            )}
            {isProcessing ? 'Processing...' : 'Explain Code'}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleChange}
          theme="codemind-dark"
          beforeMount={(monaco) => {
            monaco.editor.defineTheme('codemind-dark', THEME);
          }}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            padding: { top: 12 },
            automaticLayout: true,
            bracketPairColorization: { enabled: true },
            tabSize: 2,
            wordWrap: 'on',
          }}
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-2 border-t border-surface-700/50 flex-shrink-0 bg-surface-900/30">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>Ln {cursorPos?.lineNumber || 1}</span>
          <span className="text-surface-600">|</span>
          <span>Col {cursorPos?.column || 1}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {code.trim() && (
            <>
              <span className="text-surface-600">|</span>
              <span>{code.split('\n').length} lines</span>
              <span className="text-surface-600">|</span>
              <span>{code.length} chars</span>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
