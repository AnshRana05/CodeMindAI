import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCopy, FiDownload, FiVolume2, FiVolumeX, FiCpu, FiZap, FiCode, FiGitBranch, FiAlertTriangle, FiBarChart2, FiMessageSquare, FiFileText, FiChevronDown, FiChevronRight, FiHelpCircle, FiBookOpen, FiActivity, FiStar, FiEye, FiShield, FiAward, FiMaximize2, FiMinimize2, FiPlus, FiMinus, FiRefreshCw, FiImage, FiGlobe } from 'react-icons/fi';
import QuizPanel from '../Quiz/QuizPanel';
import mermaid from 'mermaid';
import useStore from '../../store';
import toast from 'react-hot-toast';
import { getBeginnerExplanation, translateCode } from '../../services/api';

const TRANSLATE_LANGUAGES = [
  'python', 'javascript', 'java', 'cpp', 'c', 'go',
  'typescript', 'rust', 'swift', 'kotlin', 'php', 'ruby', 'sql', 'bash'
];

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  themeVariables: {
    primaryColor: '#1f2937',
    primaryTextColor: '#e6edf3',
    primaryBorderColor: '#30363d',
    lineColor: '#58a6ff',
    secondaryColor: '#161b22',
    tertiaryColor: '#21262d',
    fontFamily: "'Inter', sans-serif",
  },
});

const CONCEPT_COLORS = {
  function_definition: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  parameters: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  return: 'bg-green-500/20 text-green-300 border-green-500/30',
  f_strings: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  string_interpolation: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  function_call: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  print: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  nesting_functions: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  comments: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  variables: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  loops: 'bg-red-500/20 text-red-300 border-red-500/30',
  conditionals: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  lists: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  dictionaries: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
};

const getConceptColor = (concept) => {
  const key = Object.keys(CONCEPT_COLORS).find(k => concept.toLowerCase().includes(k));
  return key ? CONCEPT_COLORS[key] : 'bg-surface-700 text-gray-300 border-surface-600';
};

const TABS = [
  { id: 'explanation', label: 'Explanation', icon: FiMessageSquare },
  { id: 'walkthrough', label: 'Walkthrough', icon: FiActivity },
  { id: 'concepts', label: 'Concepts', icon: FiBookOpen },
  { id: 'complexity', label: 'Complexity', icon: FiBarChart2 },
  { id: 'pseudocode', label: 'Pseudocode', icon: FiCode },
  { id: 'flowchart', label: 'Flowchart', icon: FiGitBranch },
  { id: 'variables', label: 'Variables', icon: FiEye },
  { id: 'inefficiencies', label: 'Issues', icon: FiAlertTriangle },
  { id: 'improvements', label: 'Improvements', icon: FiZap },
  { id: 'quiz', label: 'Quiz', icon: FiHelpCircle },
  { id: 'notes', label: 'Notes', icon: FiFileText },
  { id: 'beginner', label: 'Beginner', icon: FiAward },
  { id: 'translate', label: 'Translate', icon: FiGlobe },
];

const CONCEPT_ICONS = {
  function_definition: 'ƒ',
  parameters: 'P',
  return: '→',
  f_strings: 'f"',
  string_interpolation: '{}',
  function_call: '()',
  print: '⌨',
  nesting_functions: '◌',
  comments: '#',
  code_formatting: '¶',
  variables: 'V',
  loops: '↻',
  conditionals: '?',
  lists: '[]',
  dictionaries: '{}',
};

export default function OutputPanel() {
  const { output, isProcessing } = useStore();
  const [activeTab, setActiveTab] = useState('explanation');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const flowchartRef = useRef(null);
  const flowchartContainerRef = useRef(null);
  const speechSynthRef = useRef(null);
  const [flowchartLoading, setFlowchartLoading] = useState(false);
  const [flowchartError, setFlowchartError] = useState(null);
  const [flowchartDef, setFlowchartDef] = useState('');
  const [flowchartScale, setFlowchartScale] = useState(1);
  const [flowchartFullscreen, setFlowchartFullscreen] = useState(false);
  const [beginnerData, setBeginnerData] = useState(null);
  const [beginnerLoading, setBeginnerLoading] = useState(false);
  const [translationData, setTranslationData] = useState(null);
  const [translationLoading, setTranslationLoading] = useState(false);
  const [translateTarget, setTranslateTarget] = useState('javascript');
  const prevOutputRef = useRef(null);

  useEffect(() => {
    if (output !== prevOutputRef.current) {
      prevOutputRef.current = output;
      setFlowchartDef('');
      setFlowchartError(null);
      setFlowchartLoading(false);
      setBeginnerData(null);
      setBeginnerLoading(false);
      setTranslationData(null);
      setTranslationLoading(false);
    }
  }, [output]);

  useEffect(() => {
    if (activeTab === 'flowchart' && output && !flowchartDef && !flowchartLoading) {
      generateAndRenderFlowchart();
    }
  }, [output, activeTab, flowchartDef, flowchartLoading]);

  useEffect(() => {
    if (activeTab === 'beginner' && output && !beginnerData && !beginnerLoading) {
      fetchBeginnerExplanation();
    }
  }, [output, activeTab, beginnerData, beginnerLoading]);

  const generateAndRenderFlowchart = useCallback(async () => {
    if (!output) return;
    setFlowchartError(null);
    const definition = buildFlowchartDefinition();
    setFlowchartDef(definition);
    if (!definition) return;
    if (!flowchartRef.current) return;
    setFlowchartLoading(true);
    try {
      const id = 'flowchart-' + Date.now();
      const { svg } = await mermaid.render(id, definition);
      if (flowchartRef.current) {
        flowchartRef.current.innerHTML = svg;
        const svgEl = flowchartRef.current.querySelector('svg');
        if (svgEl) {
          svgEl.style.maxWidth = '100%';
          svgEl.style.height = 'auto';
        }
      }
    } catch (err) {
      setFlowchartError(err.message || 'Failed to render flowchart');
      console.warn('Flowchart render error:', err.message);
      console.warn('Flowchart definition:', definition);
    }
    setFlowchartLoading(false);
  }, [output]);

  const buildFlowchartDefinition = () => {
    if (!output) return '';
    const nodes = output.flowchart_nodes || [];
    const lines = ['flowchart TD'];
    const classDefs = [
      '    classDef start_end fill:#1a3a4a,stroke:#58a6ff,color:#e6edf3',
      '    classDef process fill:#1f2937,stroke:#58a6ff,color:#e6edf3',
      '    classDef condition fill:#3a1a1a,stroke:#f85149,color:#e6edf3',
      '    classDef input_output fill:#1a3a2a,stroke:#3fb950,color:#e6edf3',
    ];
    lines.push(...classDefs);
    if (nodes.length > 0) {
      const branchTargets = new Set();
      nodes.forEach((n) => {
        const label = n.label.replace(/"/g, '#quot;').substring(0, 50);
        const id = n.id.replace(/[^a-zA-Z0-9]/g, '_');
        switch (n.type) {
          case 'start_end':
            lines.push(`    ${id}(["${label}"]):::start_end`);
            break;
          case 'condition':
            lines.push(`    ${id}{"${label}"}:::condition`);
            if (n.branch_yes) {
              const yesId = n.branch_yes.replace(/[^a-zA-Z0-9]/g, '_');
              lines.push(`    ${id} -->|Yes| ${yesId}`);
              branchTargets.add(yesId);
            }
            if (n.branch_no) {
              const noId = n.branch_no.replace(/[^a-zA-Z0-9]/g, '_');
              lines.push(`    ${id} -->|No| ${noId}`);
              branchTargets.add(noId);
            }
            break;
          case 'input_output':
            lines.push(`    ${id}[/"${label}"/]:::input_output`);
            break;
          default:
            lines.push(`    ${id}["${label}"]:::process`);
        }
      });
      nodes.forEach((n, idx) => {
        const fromId = n.id.replace(/[^a-zA-Z0-9]/g, '_');
        if (n.type !== 'condition' && idx + 1 < nodes.length) {
          const next = nodes[idx + 1];
          const toId = next.id.replace(/[^a-zA-Z0-9]/g, '_');
          if (fromId !== toId && !branchTargets.has(toId)) {
            const alreadyLinked = lines.some(l =>
              l.startsWith(`    ${fromId} -->`) || l.startsWith(`    ${fromId}-->`)
            );
            if (!alreadyLinked) {
              lines.push(`    ${fromId} --> ${toId}`);
            }
          }
        }
      });
      return lines.join('\n');
    }
    const steps = output.line_by_line || [];
    if (steps.length === 0) return '';
    lines.push('    Start([Start]):::start_end');
    let prevId = 'Start';
    steps.forEach((s, i) => {
      const nodeId = `N${i}`;
      const label = (s.line || '(empty)').replace(/"/g, '#quot;').substring(0, 40);
      const isCond = /\b(if|else|elif|switch)\b/i.test(s.line);
      if (isCond) {
        lines.push(`    ${nodeId}{"L${s.number || i + 1}: ${label}"}:::condition`);
        lines.push(`    ${prevId} --> ${nodeId}`);
        const yesId = i < steps.length - 1 ? `N${i + 1}` : 'End';
        const noId = i < steps.length - 1 ? `End` : 'End';
        lines.push(`    ${nodeId} -->|Yes| ${yesId}`);
        lines.push(`    ${nodeId} -->|No| ${noId}`);
      } else {
        lines.push(`    ${nodeId}["L${s.number || i + 1}: ${label}"]:::process`);
        lines.push(`    ${prevId} --> ${nodeId}`);
      }
      prevId = isCond && i < steps.length - 1 ? `N${i + 1}` : nodeId;
    });
    lines.push(`    End([End]):::start_end`);
    const lastStepId = `N${steps.length - 1}`;
    if (prevId !== 'End' && lastStepId !== 'End' && !lines.some(l => l.includes(` ${lastStepId} --> End`))) {
      lines.push(`    ${lastStepId} --> End`);
    }
    return lines.join('\n');
  };

  const handleZoomIn = () => {
    setFlowchartScale(s => Math.min(s + 0.25, 3));
  };
  const handleZoomOut = () => {
    setFlowchartScale(s => Math.max(s - 0.25, 0.25));
  };
  const handleZoomReset = () => {
    setFlowchartScale(1);
  };

  const handleDownloadFlowchart = async (format = 'svg') => {
    const svgEl = flowchartRef.current?.querySelector('svg');
    if (!svgEl) { toast.error('No flowchart to download'); return; }
    try {
      if (format === 'svg') {
        const serializer = new XMLSerializer();
        const svgStr = serializer.serializeToString(svgEl);
        const blob = new Blob([svgStr], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `codemind-flowchart.svg`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('SVG downloaded');
      } else {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        const svgData = new XMLSerializer().serializeToString(svgEl);
        img.onload = () => {
          canvas.width = img.width * 2;
          canvas.height = img.height * 2;
          ctx.scale(2, 2);
          ctx.fillStyle = '#161b22';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `codemind-flowchart.png`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('PNG downloaded');
          });
        };
        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
      }
    } catch {
      toast.error('Failed to download flowchart');
    }
  };

  const toggleFlowchartFullscreen = () => {
    setFlowchartFullscreen(f => !f);
  };

  const fetchBeginnerExplanation = async () => {
    if (!output || beginnerLoading) return;
    setBeginnerLoading(true);
    try {
      const { code, language } = useStore.getState();
      const data = await getBeginnerExplanation(code, language);
      setBeginnerData(data);
    } catch (err) {
      toast.error('Failed to load beginner explanation');
    }
    setBeginnerLoading(false);
  };

  const handleTranslate = async () => {
    if (!output || translationLoading) return;
    setTranslationLoading(true);
    try {
      const { code, language } = useStore.getState();
      const data = await translateCode(code, language, translateTarget);
      setTranslationData(data);
    } catch (err) {
      toast.error('Failed to translate code');
    }
    setTranslationLoading(false);
  };

  const handleCopy = async () => {
    const text = getTabContent();
    if (text) {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard');
    }
  };

  const handleDownloadPDF = async () => {
    toast.success('Download started');
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const text = getTabContent() || 'No content';
    const lines = doc.splitTextToSize(text, 180);
    doc.setFontSize(10);
    doc.text(lines, 15, 20);
    doc.save(`codemind-${activeTab}.pdf`);
  };

  const handleSpeak = () => {
    if (!window.speechSynthesis) {
      toast.error('Speech synthesis not supported in this browser');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = getTabContent();
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.voice = window.speechSynthesis.getVoices().find(v => v.lang.startsWith('en')) || null;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const getTabContent = () => {
    if (!output) return '';
    switch (activeTab) {
      case 'explanation': return output.explanation + '\n\n' + (output.line_by_line || []).map(l => `Line ${l.number}: ${l.line}\n  ${l.explanation}${l.question ? '\n  Question: ' + l.question : ''}`).join('\n\n');
      case 'walkthrough': return output.code_walkthrough || 'No walkthrough available.';
      case 'concepts': return (output.key_concepts || []).map(c => `- ${c.concept}\n  ${c.definition}${c.analogy ? '\n  Analogy: ' + c.analogy : ''}`).join('\n\n');
      case 'complexity': return `Time Complexity: ${output.time_complexity}\nSpace Complexity: ${output.space_complexity}`;
      case 'pseudocode': return output.pseudocode || '';
      case 'flowchart': return '';
      case 'variables': return (output.variable_tracking || []).map(v => `- ${v.variable} (line ${v.line}) = ${v.value}\n  ${v.description}`).join('\n\n');
      case 'inefficiencies': return (output.inefficiencies || []).map(i => `[${i.severity}] ${i.issue}\n  Suggestion: ${i.suggestion}${i.impact ? '\n  Impact: ' + i.impact : ''}`).join('\n\n');
      case 'improvements': return output.improved_code || 'No improvements suggested.';
      case 'quiz': return (output.related_questions || []).map(q => `[${q.difficulty}] ${q.question}\n  Answer: ${q.answer}`).join('\n\n') + '\n\n' + (output.common_mistakes || []).map(m => `- ${m.mistake}\n  Why: ${m.why}\n  Fix: ${m.fix}`).join('\n\n');
      case 'notes': return output.study_notes || '';
      case 'beginner': return beginnerData ? `Overview: ${beginnerData.overview}\n\nSimple Explanation: ${beginnerData.simple_explanation}${beginnerData.real_world_analogy ? '\n\nAnalogy: ' + beginnerData.real_world_analogy : ''}${beginnerData.what_you_learned ? '\n\nWhat You Learned:\n' + beginnerData.what_you_learned.map(w => '- ' + w).join('\n') : ''}` : 'Beginner explanation not loaded.';
      case 'translate': return translationData ? `Translated Code (${translateTarget}):\n${translationData.translated_code || ''}${translationData.explanation ? '\n\nNotes: ' + translationData.explanation : ''}` : 'Translation not loaded.';
      default: return '';
    }
  };

  const toggleQuestion = (idx) => {
    setExpandedQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-gradient h-full flex flex-col"
    >
      <div className="panel-header flex-shrink-0 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <FiCpu className="text-accent-purple text-lg flex-shrink-0" />
          <span className="text-sm font-semibold text-gray-200">AI Output</span>
          {isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 ml-2"
            >
              <span className="status-dot-processing" />
              <span className="text-xs text-accent-blue">Analyzing...</span>
            </motion.div>
          )}
        </div>
        {output && (
          <div className="flex items-center gap-1">
            <button onClick={handleSpeak} className={`p-2 rounded-lg transition-all ${isSpeaking ? 'text-accent-green bg-accent-green/10' : 'btn-ghost p-2'}`} title={isSpeaking ? 'Stop' : 'Read aloud'}>
              {isSpeaking ? <FiVolume2 className="text-sm" /> : <FiVolumeX className="text-sm" />}
            </button>
            <button onClick={handleCopy} className="btn-ghost p-2" title="Copy">
              <FiCopy className="text-sm" />
            </button>
            <button onClick={handleDownloadPDF} className="btn-ghost p-2" title="Download PDF">
              <FiDownload className="text-sm" />
            </button>
          </div>
        )}
      </div>

      <div className="flex overflow-x-auto border-b border-surface-700/50 flex-shrink-0 scrollbar-none bg-surface-900/30">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab ${activeTab === tab.id ? 'tab-active' : 'tab-inactive'}`}
          >
            <tab.icon className="text-sm" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 lg:p-5">
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-full gap-4">
              <div className="relative">
                <div className="w-16 h-16 border-3 border-surface-700 border-t-accent-blue rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <FiCpu className="text-accent-blue text-xl" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-300">AI is analyzing your code...</p>
                <p className="text-xs text-gray-500 mt-1">Generating comprehensive analysis</p>
              </div>
            </motion.div>
          ) : !output ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="empty-state h-full">
              <div className="empty-state-icon">
                <FiCode className="text-xl text-gray-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-400">No analysis yet</p>
                <p className="text-xs text-gray-600">Write some code and click <span className="text-accent-blue font-medium">Explain Code</span> to get started</p>
              </div>
            </motion.div>
          ) : (
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              {activeTab === 'explanation' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-gradient-to-r from-accent-blue/5 to-accent-purple/5 border border-accent-blue/20">
                    <p className="text-sm text-gray-200 leading-relaxed">{output.explanation}</p>
                  </div>
                  {output.line_by_line && output.line_by_line.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <FiMessageSquare className="text-accent-blue" />
                        Line-by-Line Breakdown
                      </h4>
                      {output.line_by_line.map((item, i) => (
                        <div key={i} className="group">
                          <div className="flex gap-3 p-3 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-accent-blue/30 transition-all">
                            <div className="flex-shrink-0 w-8 h-8 rounded-md bg-accent-blue/10 text-accent-blue flex items-center justify-center text-xs font-mono font-bold">
                              {item.number || i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline gap-2 mb-1">
                                <code className="text-xs font-mono text-accent-cyan bg-surface-800 px-2 py-0.5 rounded break-all">{item.line || '(empty line)'}</code>
                              </div>
                              <p className="text-xs text-gray-400 leading-relaxed">{item.explanation}</p>
                              {item.concepts && item.concepts.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {item.concepts.map((c, ci) => (
                                    <span key={ci} className={`text-[10px] px-1.5 py-0.5 rounded border ${getConceptColor(c)}`}>
                                      {CONCEPT_ICONS[c] || '•'} {c.replace(/_/g, ' ')}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {item.question && (
                                <div className="mt-2 flex items-start gap-1.5 text-xs text-accent-yellow">
                                  <FiHelpCircle className="mt-0.5 flex-shrink-0" />
                                  <span><span className="font-medium">Question:</span> {item.question}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'walkthrough' && (
                <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <FiActivity className="text-accent-green" />
                    <span className="text-sm font-semibold text-gray-200">Code Walkthrough</span>
                  </div>
                  <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap font-mono text-[13px]">
                    {output.code_walkthrough || 'No walkthrough available for this code.'}
                  </div>
                </div>
              )}

              {activeTab === 'concepts' && (
                <div className="space-y-3">
                  {(output.key_concepts || []).length === 0 ? (
                    <p className="text-sm text-gray-500">No key concepts identified.</p>
                  ) : (
                    (output.key_concepts || []).map((item, i) => (
                      <div key={i} className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-accent-purple/30 transition-all">
                        <div className="flex items-center gap-2 mb-2">
                          <FiBookOpen className="text-accent-purple" />
                          <span className="text-sm font-semibold text-gray-200 capitalize">{item.concept}</span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">{item.definition}</p>
                        {item.analogy && (
                          <div className="flex items-start gap-2 p-2 rounded-lg bg-accent-yellow/5 border border-accent-yellow/20">
                            <FiStar className="text-accent-yellow text-xs mt-0.5" />
                            <div>
                              <span className="text-[10px] font-semibold text-accent-yellow uppercase">Analogy</span>
                              <p className="text-xs text-gray-400 mt-0.5">{item.analogy}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'complexity' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <FiBarChart2 className="text-accent-orange" />
                      <span className="text-sm font-semibold text-gray-200">Time Complexity</span>
                    </div>
                    <p className="text-2xl font-mono font-bold text-accent-orange">{output.time_complexity?.split(' - ')?.[0] || output.time_complexity}</p>
                    {output.time_complexity?.includes(' - ') && <p className="text-xs text-gray-500 mt-2">{output.time_complexity.split(' - ').slice(1).join(' - ')}</p>}
                  </div>
                  <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <FiBarChart2 className="text-accent-green" />
                      <span className="text-sm font-semibold text-gray-200">Space Complexity</span>
                    </div>
                    <p className="text-2xl font-mono font-bold text-accent-green">{output.space_complexity?.split(' - ')?.[0] || output.space_complexity}</p>
                    {output.space_complexity?.includes(' - ') && <p className="text-xs text-gray-500 mt-2">{output.space_complexity.split(' - ').slice(1).join(' - ')}</p>}
                  </div>
                </div>
              )}

              {activeTab === 'pseudocode' && (
                <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                  <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">{output.pseudocode}</pre>
                </div>
              )}

              {activeTab === 'flowchart' && (
                <div className={`space-y-3 ${flowchartFullscreen ? 'fixed inset-0 z-50 bg-surface-950 p-4 flex flex-col' : ''}`}>
                  {flowchartFullscreen && (
                    <div className="flex items-center justify-between flex-shrink-0 mb-2">
                      <h3 className="text-sm font-semibold text-gray-200">Flowchart</h3>
                      <button onClick={toggleFlowchartFullscreen} className="p-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all">
                        <FiMinimize2 className="text-sm" />
                      </button>
                    </div>
                  )}
                  <div className="flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <button onClick={handleZoomOut} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all disabled:opacity-30" disabled={flowchartScale <= 0.25} title="Zoom out">
                        <FiMinus className="text-sm" />
                      </button>
                      <span className="text-xs text-gray-500 w-10 text-center font-mono">{Math.round(flowchartScale * 100)}%</span>
                      <button onClick={handleZoomIn} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all disabled:opacity-30" disabled={flowchartScale >= 3} title="Zoom in">
                        <FiPlus className="text-sm" />
                      </button>
                      <div className="w-px h-4 bg-surface-700 mx-1" />
                      <button onClick={handleZoomReset} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all text-xs" title="Reset zoom">
                        <FiRefreshCw className="text-sm" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleDownloadFlowchart('svg')} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all" title="Download as SVG">
                        <FiCode className="text-sm" />
                      </button>
                      <button onClick={() => handleDownloadFlowchart('png')} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all" title="Download as PNG">
                        <FiImage className="text-sm" />
                      </button>
                      <div className="w-px h-4 bg-surface-700 mx-1" />
                      {!flowchartFullscreen && (
                        <button onClick={toggleFlowchartFullscreen} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all" title="Fullscreen">
                          <FiMaximize2 className="text-sm" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div
                    ref={flowchartContainerRef}
                    className={`rounded-xl bg-surface-800/50 border border-surface-700/50 overflow-auto ${
                      flowchartFullscreen ? 'flex-1' : 'min-h-[400px] max-h-[600px]'
                    }`}
                  >
                    <div className="relative min-h-[350px]">
                      {flowchartLoading && (
                        <div className="absolute inset-0 flex items-center justify-center gap-3 z-10 bg-surface-800/80 rounded-xl">
                          <div className="w-5 h-5 border-2 border-surface-600 border-t-accent-blue rounded-full animate-spin" />
                          <span className="text-sm text-gray-500">Rendering flowchart...</span>
                        </div>
                      )}
                      {flowchartError && !flowchartLoading ? (
                        <div className="flex flex-col items-center justify-center min-h-[350px] gap-3 p-4">
                          <FiAlertTriangle className="text-xl text-accent-red" />
                          <p className="text-sm text-red-400 text-center">{flowchartError}</p>
                          <button onClick={generateAndRenderFlowchart} className="btn-primary text-xs flex items-center gap-2">
                            <FiRefreshCw className="text-sm" /> Retry
                          </button>
                          {flowchartDef && (
                            <details className="w-full max-w-lg mt-2">
                              <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300">Raw definition</summary>
                              <pre className="text-xs text-gray-400 bg-surface-900 p-3 rounded-lg mt-2 overflow-auto max-h-48">{flowchartDef}</pre>
                            </details>
                          )}
                        </div>
                      ) : (
                        <div
                          ref={flowchartRef}
                          className="flex items-start justify-center p-4 transition-transform duration-200"
                          style={{ transform: `scale(${flowchartScale})`, transformOrigin: 'center top' }}
                        />
                      )}
                    </div>
                  </div>
                  {!flowchartError && flowchartDef && (
                    <div className="flex items-center gap-3 flex-shrink-0 text-[10px] text-gray-500 px-1">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: '#1a3a4a', border: '1px solid #58a6ff' }} />
                        Start/End
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: '#1f2937', border: '1px solid #58a6ff' }} />
                        Process
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: '#3a1a1a', border: '1px solid #f85149' }} />
                        Condition
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: '#1a3a2a', border: '1px solid #3fb950' }} />
                        I/O
                      </span>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'variables' && (
                <div className="space-y-2">
                  {(output.variable_tracking || []).length === 0 ? (
                    <p className="text-sm text-gray-500">No variable tracking data available.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-surface-700/50">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-gray-400 border-b border-surface-700 bg-surface-800/50">
                            <th className="text-left py-2.5 px-3 font-semibold">Variable</th>
                            <th className="text-left py-2.5 px-3 font-semibold">Line</th>
                            <th className="text-left py-2.5 px-3 font-semibold">Value</th>
                            <th className="text-left py-2.5 px-3 font-semibold">Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(output.variable_tracking || []).map((v, i) => (
                            <tr key={i} className="border-b border-surface-700/30 hover:bg-surface-800/30 transition-colors">
                              <td className="py-2.5 px-3 font-mono text-accent-cyan">{v.variable}</td>
                              <td className="py-2.5 px-3">
                                <span className="bg-accent-blue/10 text-accent-blue px-1.5 py-0.5 rounded text-[10px] font-mono">{v.line}</span>
                              </td>
                              <td className="py-2.5 px-3 font-mono text-accent-green">{v.value}</td>
                              <td className="py-2.5 px-3 text-gray-400">{v.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'inefficiencies' && (
                <div className="space-y-3">
                  {(output.inefficiencies || []).length === 0 ? (
                    <div className="p-4 rounded-xl bg-accent-green/5 border border-accent-green/20 flex items-center gap-3">
                      <FiShield className="text-accent-green" />
                      <p className="text-sm text-accent-green">No major inefficiencies detected in this code.</p>
                    </div>
                  ) : (
                    (output.inefficiencies || []).map((item, i) => (
                      <div key={i} className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-accent-orange/30 transition-all">
                        <div className="flex items-start gap-3">
                          <div className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                            item.severity === 'high' ? 'bg-red-400 shadow-[0_0_6px_rgba(248,81,73,0.4)]' : item.severity === 'medium' ? 'bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.4)]' : 'bg-blue-400'
                          }`} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-gray-200">{item.issue}</span>
                              <span className={`badge text-[10px] ${
                                item.severity === 'high' ? 'badge-red' : item.severity === 'medium' ? 'badge-orange' : 'badge-blue'
                              }`}>{item.severity}</span>
                            </div>
                            {item.suggestion && <p className="text-xs text-gray-400 mt-1"><span className="text-accent-cyan font-medium">Suggestion:</span> {item.suggestion}</p>}
                            {item.impact && <p className="text-xs text-gray-500 mt-1"><span className="text-accent-yellow font-medium">Impact:</span> {item.impact}</p>}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'improvements' && (
                <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <FiZap className="text-accent-yellow" />
                    <span className="text-sm font-semibold text-gray-200">Improved Code</span>
                  </div>
                  <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">{output.improved_code || 'No improvements suggested.'}</pre>
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className="space-y-6">
                  <div className="card p-5">
                    <QuizPanel />
                  </div>
                  <div className="border-t border-surface-700/50 pt-4">
                    {(output.related_questions || []).length > 0 && (
                      <div className="space-y-2 mb-4">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                          <FiHelpCircle className="text-accent-purple" />
                          Related Questions from Analysis
                        </h4>
                        {(output.related_questions || []).map((q, i) => (
                          <div key={i} className="p-3 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-accent-blue/30 transition-all">
                            <button
                              onClick={() => toggleQuestion(i)}
                              className="w-full flex items-start gap-3 text-left"
                            >
                              <div className="flex-shrink-0 mt-0.5">
                                {expandedQuestions[i] ? <FiChevronDown className="text-accent-blue" /> : <FiChevronRight className="text-gray-500" />}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm text-gray-200">{q.question}</span>
                                  <span className={`badge text-[10px] ${
                                    q.difficulty === 'easy' ? 'badge-green' : q.difficulty === 'medium' ? 'badge-orange' : 'badge-red'
                                  }`}>{q.difficulty}</span>
                                </div>
                                <AnimatePresence>
                                  {expandedQuestions[i] && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                      <div className="mt-2 p-2 rounded-lg bg-accent-green/5 border border-accent-green/20">
                                        <span className="text-[10px] font-semibold text-accent-green uppercase">Answer</span>
                                        <p className="text-xs text-gray-400 mt-0.5">{q.answer}</p>
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {(output.common_mistakes || []).length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                          <FiAlertTriangle className="text-accent-red" />
                          Common Mistakes
                        </h4>
                        {(output.common_mistakes || []).map((m, i) => (
                          <div key={i} className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 hover:border-red-500/40 transition-all">
                            <div className="flex items-start gap-3">
                              <FiAlertTriangle className="text-accent-red mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-medium text-gray-200 mb-1">{m.mistake}</p>
                                <p className="text-xs text-gray-500 mb-1"><span className="text-accent-orange">Why:</span> {m.why}</p>
                                <p className="text-xs text-accent-green"><span className="font-medium">Fix:</span> {m.fix}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {(output.related_questions || []).length === 0 && (output.common_mistakes || []).length === 0 && (
                      <p className="text-sm text-gray-500 text-center">No additional quiz content available.</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <FiFileText className="text-accent-green" />
                    <span className="text-sm font-semibold text-gray-200">Study Notes</span>
                  </div>
                  <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{output.study_notes}</div>
                </div>
              )}

              {activeTab === 'beginner' && (
                <div className="space-y-4">
                  {beginnerLoading ? (
                    <div className="flex items-center justify-center min-h-[200px] gap-3">
                      <div className="w-5 h-5 border-2 border-surface-600 border-t-accent-purple rounded-full animate-spin" />
                      <span className="text-sm text-gray-500">Creating beginner explanation...</span>
                    </div>
                  ) : beginnerData ? (
                    <>
                      <div className="p-4 rounded-xl bg-gradient-to-r from-accent-purple/10 to-accent-yellow/5 border border-accent-purple/20">
                        <div className="flex items-center gap-2 mb-2">
                          <FiAward className="text-accent-purple" />
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">In Plain English</span>
                        </div>
                        <p className="text-sm text-gray-200 leading-relaxed">{beginnerData.overview}</p>
                      </div>

                      <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <FiBookOpen className="text-accent-yellow" />
                          Simple Explanation
                        </h4>
                        <p className="text-sm text-gray-300 leading-relaxed">{beginnerData.simple_explanation}</p>
                      </div>

                      {beginnerData.real_world_analogy && (
                        <div className="p-4 rounded-xl bg-accent-yellow/5 border border-accent-yellow/20">
                          <div className="flex items-center gap-2 mb-2">
                            <FiStar className="text-accent-yellow" />
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Real-World Analogy</span>
                          </div>
                          <p className="text-sm text-gray-300 leading-relaxed italic">{beginnerData.real_world_analogy}</p>
                        </div>
                      )}

                      {beginnerData.line_by_line_simple && beginnerData.line_by_line_simple.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <FiMessageSquare className="text-accent-green" />
                            Line-by-Line (Simple)
                          </h4>
                          {beginnerData.line_by_line_simple.map((item, i) => (
                            <div key={i} className="flex gap-3 p-3 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-accent-purple/30 transition-all">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-accent-purple/10 text-accent-purple flex items-center justify-center text-xs font-mono font-bold">
                                {item.number || i + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <code className="text-xs font-mono text-accent-cyan bg-surface-800 px-2 py-0.5 rounded break-all mb-1 inline-block">{item.line || '(empty line)'}</code>
                                <p className="text-xs text-gray-400 leading-relaxed mt-1">{item.explanation}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {beginnerData.what_you_learned && beginnerData.what_you_learned.length > 0 && (
                        <div className="p-4 rounded-xl bg-accent-green/5 border border-accent-green/20">
                          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <FiStar className="text-accent-green" />
                            What You Learned
                          </h4>
                          <ul className="space-y-2">
                            {beginnerData.what_you_learned.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                                <span className="text-accent-green mt-0.5">✦</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center min-h-[200px] gap-3 text-gray-500">
                      <FiAward className="text-2xl" />
                      <p className="text-sm">Select a feature to analyze your code</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'translate' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <FiGlobe className="text-accent-blue" />
                      <span className="text-sm font-semibold text-gray-200">Code Translation</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 mb-4">
                      <div className="flex-1">
                        <label className="text-xs text-gray-500 mb-1 block">Target Language</label>
                        <select
                          value={translateTarget}
                          onChange={(e) => setTranslateTarget(e.target.value)}
                          className="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-accent-blue transition-colors"
                        >
                          {TRANSLATE_LANGUAGES.map((l) => (
                            <option key={l} value={l} className="bg-surface-800">
                              {l.charAt(0).toUpperCase() + l.slice(1)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={handleTranslate}
                        disabled={translationLoading}
                        className="btn-gradient flex items-center justify-center gap-2 text-xs px-5 py-2.5"
                      >
                        {translationLoading ? (
                          <FiRefreshCw className="text-sm animate-spin" />
                        ) : (
                          <FiGlobe className="text-sm" />
                        )}
                        {translationLoading ? 'Translating...' : 'Translate'}
                      </button>
                    </div>
                  </div>

                  {translationLoading ? (
                    <div className="flex items-center justify-center min-h-[200px] gap-3">
                      <div className="w-5 h-5 border-2 border-surface-600 border-t-accent-blue rounded-full animate-spin" />
                      <span className="text-sm text-gray-500">Translating code...</span>
                    </div>
                  ) : translationData ? (
                    <>
                      <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <FiGlobe className="text-accent-blue" />
                          Translated Code ({translateTarget})
                        </h4>
                        <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed bg-surface-900/50 p-4 rounded-lg border border-surface-700/30 overflow-auto max-h-[400px]">
                          {translationData.translated_code || 'No translation available.'}
                        </pre>
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(translationData.translated_code || '');
                              toast.success('Copied to clipboard');
                            }}
                            className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5"
                          >
                            <FiCopy className="text-xs" /> Copy
                          </button>
                        </div>
                      </div>

                      {translationData.explanation && (
                        <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
                          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Translation Notes</h4>
                          <p className="text-sm text-gray-300 leading-relaxed">{translationData.explanation}</p>
                        </div>
                      )}

                      {translationData.notes && translationData.notes.length > 0 && (
                        <div className="p-4 rounded-xl bg-accent-blue/5 border border-accent-blue/20">
                          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Key Translation Points</h4>
                          <ul className="space-y-2">
                            {translationData.notes.map((note, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                                <span className="text-accent-blue mt-1 w-1.5 h-1.5 rounded-full bg-accent-blue flex-shrink-0" />
                                {note}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center min-h-[200px] gap-3 text-gray-500">
                      <FiGlobe className="text-2xl" />
                      <p className="text-sm">Select a target language and click Translate</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
