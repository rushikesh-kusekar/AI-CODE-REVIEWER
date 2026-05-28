import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import { 
  UploadCloud, 
  Terminal, 
  Play, 
  Copy, 
  Check, 
  ShieldAlert, 
  Bug, 
  Cpu, 
  CheckCircle,
  FileCode,
  Award,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const languagesList = ['Python', 'JavaScript', 'Java', 'C++', 'TypeScript'];

const Upload = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('Python');
  const [codeContent, setCodeContent] = useState('');
  const [fileDragging, setFileDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('Initializing Analyzer...');
  
  // Review result state
  const [reviewResult, setReviewResult] = useState(null);
  const [activeResultTab, setActiveResultTab] = useState('summary');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setFileDragging(true);
  };

  const handleDragLeave = () => {
    setFileDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setFileDragging(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const processFile = (file) => {
    setTitle(file.name.split('.')[0]);
    
    // Attempt language auto-detection
    const ext = file.name.split('.').pop().toLowerCase();
    const mapping = {
      py: 'Python',
      js: 'JavaScript',
      jsx: 'JavaScript',
      ts: 'TypeScript',
      tsx: 'TypeScript',
      cpp: 'C++',
      cc: 'C++',
      cxx: 'C++',
      h: 'C++',
      hpp: 'C++',
      java: 'Java'
    };
    if (mapping[ext]) {
      setLanguage(mapping[ext]);
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setCodeContent(e.target.result);
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!codeContent.trim()) return;

    setLoading(true);
    setReviewResult(null);
    
    // Simulate interactive analysis phases for amazing premium feel
    const stages = [
      'Sending code package to review engine...',
      'Running AST complexity verification...',
      'Isolating potential security leak vectors...',
      'Finalizing refactored code improvements...'
    ];

    let stageIdx = 0;
    const interval = setInterval(() => {
      if (stageIdx < stages.length) {
        setLoadingStage(stages[stageIdx]);
        stageIdx++;
      }
    }, 1500);

    try {
      const payload = {
        title: title.trim() || 'Untitled Audit',
        language,
        code_content: codeContent
      };
      const response = await api.post('/api/reviews/create', payload);
      
      clearInterval(interval);
      setReviewResult(response.data);
    } catch (error) {
      console.error("Failed to run code review", error);
      alert("Error: Analysis session encountered a network issue. Check backend logs.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleCopyCode = (codeText) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const scoreColors = (score) => {
    if (score >= 8) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 6) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">AI Code Auditor</h1>
        <p className="text-slate-400 text-xs mt-1">Upload code sheets or paste modules to run structural audits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Code Editor Workspace */}
        <div className="lg:col-span-6 flex flex-col space-y-4">
          <form onSubmit={handleAnalyze} className="glass-panel rounded-2xl p-6 border border-slate-800/80 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Title input */}
              <div className="flex-1 flex flex-col space-y-1">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">File/Module Title</label>
                <input
                  type="text"
                  placeholder="e.g., UserService"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="glass-input text-xs py-2 bg-slate-900/50"
                  required
                />
              </div>

              {/* Language Selection */}
              <div className="w-full sm:w-48 flex flex-col space-y-1">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Programming Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="glass-input text-xs py-2 bg-slate-900/50 appearance-none cursor-pointer"
                >
                  {languagesList.map(lang => (
                    <option key={lang} value={lang} className="bg-slate-900 text-slate-200">{lang}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Drag & Drop or Editor */}
            <div className="flex flex-col space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Code Sheet</label>
                <label className="text-[10px] text-indigo-400 hover:text-indigo-300 cursor-pointer font-bold transition-colors">
                  Upload file instead
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".py,.js,.jsx,.ts,.tsx,.cpp,.h,.java"
                  />
                </label>
              </div>

              {codeContent.trim() === '' ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border border-dashed rounded-xl h-96 flex flex-col items-center justify-center p-6 text-center transition-all ${
                    fileDragging 
                      ? 'border-indigo-500 bg-indigo-500/5 scale-[0.99]' 
                      : 'border-slate-800 bg-slate-900/20 hover:border-slate-700/60'
                  }`}
                >
                  <UploadCloud className="w-10 h-10 text-slate-500 mb-3" />
                  <p className="text-slate-300 text-xs font-bold">Drag and drop code sheet here</p>
                  <p className="text-slate-500 text-[10px] mt-1">Accepts PY, JS, TS, Java, or C++ files</p>
                  <span className="text-slate-600 text-xs my-3">or</span>
                  <button
                    type="button"
                    onClick={() => setCodeContent('// Paste code or drop files here... \n')}
                    className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-300 hover:text-slate-100 rounded-lg text-xs font-bold transition-all"
                  >
                    Start typing manually
                  </button>
                </div>
              ) : (
                <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-slate-950 font-mono text-xs">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-slate-900/40 text-slate-400">
                    <div className="flex items-center space-x-1.5">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      <span>code_editor.{language.toLowerCase() === 'c++' ? 'cpp' : (language.toLowerCase() === 'python' ? 'py' : 'js')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCodeContent('')}
                      className="text-[10px] text-slate-500 hover:text-red-400 font-bold"
                    >
                      Clear File
                    </button>
                  </div>
                  <textarea
                    value={codeContent}
                    onChange={(e) => setCodeContent(e.target.value)}
                    className="w-full h-80 bg-transparent text-slate-300 p-4 focus:outline-none resize-none font-mono focus:ring-0"
                    placeholder="// Write or paste code sheets here..."
                  />
                </div>
              )}
            </div>

            {/* Run Analysis Trigger */}
            <button
              type="submit"
              disabled={loading || !codeContent.trim() || codeContent.startsWith('// Paste code')}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch AI Audit</span>
            </button>
          </form>
        </div>

        {/* Right Side: Tabbed AI Analysis Result Output */}
        <div className="lg:col-span-6 flex flex-col space-y-4">
          <AnimatePresence mode="wait">
            {loading ? (
              // Floating interactive Loading Console
              <motion.div
                key="loader"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-panel rounded-2xl p-10 border border-slate-800/80 flex flex-col items-center justify-center text-center h-[540px]"
              >
                <Loader size="lg" text={loadingStage} />
                <div className="mt-8 max-w-xs text-[10px] text-slate-500 font-semibold space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span>Package Audit Engine</span>
                    <span className="text-emerald-400">READY</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Groq LLM Connection</span>
                    <span className="text-indigo-400 animate-pulse">CONNECTING</span>
                  </div>
                </div>
              </motion.div>
            ) : reviewResult ? (
              // Detailed AI Review Board
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden flex flex-col h-[540px]"
              >
                {/* Header Score Overview */}
                <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950/20 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">{reviewResult.title}</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Complexity: {reviewResult.ai_feedback?.complexity || 'Medium'}</p>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-xl border text-sm font-extrabold flex items-center space-x-1.5 ${scoreColors(reviewResult.score)}`}>
                    <Award className="w-4 h-4" />
                    <span>Score: {reviewResult.score}/10</span>
                  </div>
                </div>

                {/* Tabs selection */}
                <div className="flex border-b border-slate-900 text-xs font-bold text-slate-400">
                  <button
                    onClick={() => setActiveResultTab('summary')}
                    className={`flex-1 py-3 text-center border-b-2 transition-all ${
                      activeResultTab === 'summary' 
                        ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                        : 'border-transparent hover:text-slate-300'
                    }`}
                  >
                    Summary
                  </button>
                  <button
                    onClick={() => setActiveResultTab('issues')}
                    className={`flex-1 py-3 text-center border-b-2 transition-all ${
                      activeResultTab === 'issues' 
                        ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                        : 'border-transparent hover:text-slate-300'
                    }`}
                  >
                    Bugs & Threats ({reviewResult.bugs_found + reviewResult.security_issues})
                  </button>
                  <button
                    onClick={() => setActiveResultTab('optimizations')}
                    className={`flex-1 py-3 text-center border-b-2 transition-all ${
                      activeResultTab === 'optimizations' 
                        ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                        : 'border-transparent hover:text-slate-300'
                    }`}
                  >
                    Suggestions
                  </button>
                  <button
                    onClick={() => setActiveResultTab('refactored')}
                    className={`flex-1 py-3 text-center border-b-2 transition-all ${
                      activeResultTab === 'refactored' 
                        ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                        : 'border-transparent hover:text-slate-300'
                    }`}
                  >
                    Refactored Code
                  </button>
                </div>

                {/* Content Section */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {/* SUMMARY TAB */}
                  {activeResultTab === 'summary' && (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">AI Summary Report</h4>
                        <p className="text-slate-300 text-xs leading-relaxed">
                          {reviewResult.ai_feedback?.summary || 'No review summary generated. Sandbox fallback logic complete.'}
                        </p>
                      </div>

                      {/* Structural highlights */}
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-900 text-xs">
                        <div className="bg-slate-900/40 border border-slate-900 rounded-xl p-3 flex flex-col justify-center">
                          <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Bugs Identified</span>
                          <span className="text-base font-extrabold text-amber-400 mt-1">{reviewResult.bugs_found} defects</span>
                        </div>
                        <div className="bg-slate-900/40 border border-slate-900 rounded-xl p-3 flex flex-col justify-center">
                          <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Security Threats</span>
                          <span className="text-base font-extrabold text-red-400 mt-1">{reviewResult.security_issues} critical</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ISSUES TAB */}
                  {activeResultTab === 'issues' && (
                    <div className="space-y-4">
                      {/* Security Issues list */}
                      <div>
                        <h4 className="text-xs font-extrabold text-red-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                          <ShieldAlert className="w-4 h-4 animate-pulse" />
                          <span>Vulnerability Alerts ({reviewResult.security_issues})</span>
                        </h4>
                        {reviewResult.ai_feedback?.security_issues?.length > 0 ? (
                          <ul className="space-y-2 text-xs">
                            {reviewResult.ai_feedback.security_issues.map((sec, idx) => (
                              <li key={idx} className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl text-slate-300 flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                                <span>{sec}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 text-xs italic">No obvious high-severity security vectors found.</p>
                        )}
                      </div>

                      {/* Bugs found list */}
                      <div className="pt-2">
                        <h4 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                          <Bug className="w-4 h-4" />
                          <span>Defects & Anomalies ({reviewResult.bugs_found})</span>
                        </h4>
                        {reviewResult.ai_feedback?.bugs?.length > 0 ? (
                          <ul className="space-y-2 text-xs">
                            {reviewResult.ai_feedback.bugs.map((bug, idx) => (
                              <li key={idx} className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-slate-300 flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                                <span>{bug}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 text-xs italic">No logical runtime or syntax bugs isolated.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SUGGESTIONS TAB */}
                  {activeResultTab === 'optimizations' && (
                    <div className="space-y-4">
                      {/* Optimizations list */}
                      <div>
                        <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                          <Cpu className="w-4 h-4" />
                          <span>Optimizations ({reviewResult.suggestions})</span>
                        </h4>
                        {reviewResult.ai_feedback?.optimizations?.length > 0 ? (
                          <ul className="space-y-2 text-xs">
                            {reviewResult.ai_feedback.optimizations.map((opt, idx) => (
                              <li key={idx} className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-slate-300 flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                                <span>{opt}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 text-xs italic">Complexity scans passed. Code performance is optimal.</p>
                        )}
                      </div>

                      {/* Best practices list */}
                      <div className="pt-2">
                        <h4 className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                          <CheckCircle className="w-4 h-4" />
                          <span>Structure & Best Practices</span>
                        </h4>
                        {reviewResult.ai_feedback?.best_practices?.length > 0 ? (
                          <ul className="space-y-2 text-xs">
                            {reviewResult.ai_feedback.best_practices.map((bp, idx) => (
                              <li key={idx} className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-slate-300 flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                                <span>{bp}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 text-xs italic">Syntax complies cleanly with language styles.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* REFACTORED CODE TAB */}
                  {activeResultTab === 'refactored' && (
                    <div className="space-y-3 h-full flex flex-col">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">AI Suggested Refactor</span>
                        <button
                          onClick={() => handleCopyCode(reviewResult.ai_feedback?.refactored_code || '')}
                          className="flex items-center space-x-1 text-slate-400 hover:text-slate-200 text-[10px] font-bold"
                        >
                          {copiedCode ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="flex-1 min-h-[220px] bg-slate-950 border border-slate-900 rounded-xl p-4 overflow-y-auto font-mono text-[11px] text-indigo-200 select-all whitespace-pre">
                        {reviewResult.ai_feedback?.refactored_code || '// No suggested refactoring modifications provided.'}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              // Empty result state / guidelines
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel rounded-2xl p-10 border border-slate-800/80 flex flex-col items-center justify-center text-center h-[540px] text-slate-500 space-y-4"
              >
                <div className="w-14 h-14 rounded-full bg-slate-900 border border-slate-800/50 flex items-center justify-center text-slate-600">
                  <FileCode className="w-6 h-6" />
                </div>
                <div className="max-w-xs">
                  <h4 className="text-sm font-bold text-slate-300">Auditor Result Output</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Fill the title, select language type, load your files, and trigger the auditor scan to review report details.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Upload;
