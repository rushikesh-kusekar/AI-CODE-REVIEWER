import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ReviewCard from '../components/ReviewCard';
import Loader from '../components/Loader';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  Code, 
  X, 
  Copy, 
  Check, 
  Printer, 
  Award, 
  Sparkles,
  Bug,
  ShieldAlert,
  Cpu,
  Bookmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const languagesList = ['Python', 'JavaScript', 'Java', 'C++', 'TypeScript'];

const History = () => {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(null);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);
  const limit = 6;

  // Modal detailed report state
  const [activeReview, setActiveReview] = useState(null);
  const [modalTab, setModalTab] = useState('summary');
  const [copiedReport, setCopiedReport] = useState(false);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      
      let url = `/api/reviews/all?page=${page}&limit=${limit}`;
      if (search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
      if (language) url += `&language=${encodeURIComponent(language)}`;
      if (isBookmarked !== null) url += `&is_bookmarked=${isBookmarked}`;

      const response = await api.get(url);
      setReviews(response.data.reviews || []);
      setTotalPages(response.data.total_pages || 1);
      setTotalReviews(response.data.total || 0);
    } catch (error) {
      console.error("Failed to load historical reviews", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page, language, isBookmarked]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchReviews();
  };

  const handleEditTitle = async (id, updatedTitle) => {
    try {
      const response = await api.put(`/api/reviews/update/${id}`, { title: updatedTitle });
      // Update local state list
      setReviews(prev => prev.map(r => r.id === id ? { ...r, title: response.data.title } : r));
      if (activeReview && activeReview.id === id) {
        setActiveReview(prev => ({ ...prev, title: response.data.title }));
      }
    } catch (error) {
      console.error("Failed to update title", error);
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this code review report?")) return;
    try {
      await api.delete(`/api/reviews/delete/${id}`);
      setReviews(prev => prev.filter(r => r.id !== id));
      if (activeReview && activeReview.id === id) {
        setActiveReview(null);
      }
      // Re-fetch list to balance paginated views
      fetchReviews();
    } catch (error) {
      console.error("Failed to delete review record", error);
    }
  };

  const handleToggleBookmark = async (id) => {
    try {
      const response = await api.put(`/api/reviews/bookmark/${id}`);
      setReviews(prev => prev.map(r => r.id === id ? { ...r, is_bookmarked: response.data.is_bookmarked } : r));
      if (activeReview && activeReview.id === id) {
        setActiveReview(prev => ({ ...prev, is_bookmarked: response.data.is_bookmarked }));
      }
    } catch (error) {
      console.error("Failed to toggle bookmark status", error);
    }
  };

  const handleCopyReport = (review) => {
    const feedback = review.ai_feedback || {};
    const reportText = `
CODE REVIEW REPORT: ${review.title}
Language: ${review.language}
Date: ${new Date(review.created_at).toLocaleDateString()}
Score: ${review.score}/10
Complexity: ${feedback.complexity || 'Medium'}

SUMMARY:
${feedback.summary || ''}

BUGS IDENTIFIED:
${(feedback.bugs || []).join('\n')}

SECURITY VULNERABILITIES:
${(feedback.security_issues || []).join('\n')}

OPTIMIZATION RECOMMENDATIONS:
${(feedback.optimizations || []).join('\n')}
    `;
    
    navigator.clipboard.writeText(reportText.trim());
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  // Modern browser-native print PDF generator
  const handleDownloadPDF = () => {
    window.print();
  };

  const scoreColors = (score) => {
    if (score >= 8) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 6) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <div className="space-y-6 print:bg-white print:text-black">
      {/* Hide controls on print mode */}
      <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Review History</h1>
          <p className="text-slate-400 text-xs mt-1">Audit trail log of code modules analyzed.</p>
        </div>
      </div>

      {/* Filter and Search Bar (Hidden on print) */}
      <div className="print:hidden glass-panel rounded-2xl p-5 border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search report titles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input pl-10 pr-4 py-2 w-full text-xs"
          />
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Language filter */}
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setPage(1);
            }}
            className="glass-input text-xs py-2 bg-slate-900/50 appearance-none cursor-pointer w-full sm:w-36"
          >
            <option value="" className="bg-slate-900 text-slate-400">All Languages</option>
            {languagesList.map(lang => (
              <option key={lang} value={lang} className="bg-slate-900 text-slate-200">{lang}</option>
            ))}
          </select>

          {/* Bookmarks Toggle filter */}
          <button
            onClick={() => {
              setIsBookmarked(prev => (prev === null ? true : null));
              setPage(1);
            }}
            className={`flex items-center space-x-1 text-xs py-2 px-3 rounded-xl border transition-colors w-full sm:w-auto justify-center ${
              isBookmarked !== null
                ? 'text-amber-400 border-amber-500/30 bg-amber-500/10 font-bold'
                : 'text-slate-400 border-slate-800 hover:text-amber-400 bg-slate-900/50'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isBookmarked !== null ? 'fill-current' : ''}`} />
            <span>Bookmarked</span>
          </button>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="py-20 text-center print:hidden">
          <Loader size="md" text="Reading repository reports..." />
        </div>
      ) : reviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 print:hidden">
          {reviews.map(review => (
            <ReviewCard
              key={review.id}
              review={review}
              onView={(r) => {
                setActiveReview(r);
                setModalTab('summary');
              }}
              onDelete={handleDeleteReview}
              onEditTitle={handleEditTitle}
              onToggleBookmark={handleToggleBookmark}
            />
          ))}
        </div>
      ) : (
        <div className="p-16 text-center text-slate-500 border border-dashed border-slate-850 rounded-2xl flex flex-col items-center justify-center space-y-3 print:hidden">
          <Code className="w-12 h-12 text-slate-700" />
          <h3 className="text-sm font-bold text-slate-400">No review logs matching search criteria.</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-normal">
            Try adjusting search terms, selecting other languages, or clicking upload to review and save code.
          </p>
        </div>
      )}

      {/* Pagination Controls (Hidden on print) */}
      {!loading && totalReviews > limit && (
        <div className="print:hidden flex items-center justify-between border-t border-slate-850 pt-5">
          <span className="text-slate-500 text-xs font-semibold">
            Showing Page {page} of {totalPages} ({totalReviews} reports found)
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(prev => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200 hover:border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200 hover:border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* PRINT STYLING TARGET CONTAINER */}
      {/* This renders only inside print preview window for neat formatting! */}
      {activeReview && (
        <div className="hidden print:block font-serif text-slate-900 bg-white p-12 max-w-4xl mx-auto space-y-6">
          <div className="border-b-4 border-indigo-900 pb-4">
            <h1 className="text-4xl font-extrabold text-indigo-950">{activeReview.title}</h1>
            <div className="flex justify-between items-center text-sm text-slate-600 mt-2 font-mono">
              <span>Language: {activeReview.language}</span>
              <span>Audited on: {new Date(activeReview.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 border-b pb-6">
            <div className="p-4 bg-slate-100 rounded-lg">
              <span className="text-xs uppercase text-slate-500 font-extrabold">Quality Audit Score</span>
              <p className="text-3xl font-extrabold text-indigo-950 mt-1">{activeReview.score}/10</p>
            </div>
            <div className="p-4 bg-slate-100 rounded-lg">
              <span className="text-xs uppercase text-slate-500 font-extrabold">Logical Complexity</span>
              <p className="text-3xl font-extrabold text-indigo-950 mt-1">{activeReview.ai_feedback?.complexity || 'Medium'}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-indigo-950">AI Summary Overview</h3>
            <p className="text-slate-800 text-sm leading-relaxed">{activeReview.ai_feedback?.summary}</p>
          </div>

          {activeReview.ai_feedback?.security_issues?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-rose-800">Security Threats isolated</h3>
              <ul className="list-disc pl-5 text-sm space-y-1.5">
                {activeReview.ai_feedback.security_issues.map((sec, idx) => <li key={idx}>{sec}</li>)}
              </ul>
            </div>
          )}

          {activeReview.ai_feedback?.bugs?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-amber-800">Defects & Bugs found</h3>
              <ul className="list-disc pl-5 text-sm space-y-1.5">
                {activeReview.ai_feedback.bugs.map((bug, idx) => <li key={idx}>{bug}</li>)}
              </ul>
            </div>
          )}

          {activeReview.ai_feedback?.optimizations?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-emerald-800">Optimizations recommended</h3>
              <ul className="list-disc pl-5 text-sm space-y-1.5">
                {activeReview.ai_feedback.optimizations.map((opt, idx) => <li key={idx}>{opt}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Detailed Modal (Hidden on Print) */}
      <AnimatePresence>
        {activeReview && (
          <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop filter overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveReview(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-3xl h-[600px] glass-panel rounded-3xl border border-slate-800/80 overflow-hidden flex flex-col shadow-2xl z-10"
            >
              {/* Header Title */}
              <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950/20 border-b border-slate-800 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-100 truncate max-w-[320px]">{activeReview.title}</h3>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Language: {activeReview.language} | complexity: {activeReview.ai_feedback?.complexity || 'Medium'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleToggleBookmark(activeReview.id)}
                    className="p-2 rounded-xl bg-slate-900 border border-slate-850 hover:text-amber-400"
                  >
                    <Bookmark className={`w-4 h-4 ${activeReview.is_bookmarked ? 'fill-amber-400 text-amber-400' : 'text-slate-500'}`} />
                  </button>
                  <button
                    onClick={() => setActiveReview(null)}
                    className="p-2 rounded-xl bg-slate-900 border border-slate-850 text-slate-500 hover:text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-900 text-xs font-bold text-slate-400">
                <button
                  onClick={() => setModalTab('summary')}
                  className={`flex-1 py-3 text-center border-b-2 transition-all ${
                    modalTab === 'summary' 
                      ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                      : 'border-transparent hover:text-slate-300'
                  }`}
                >
                  Summary
                </button>
                <button
                  onClick={() => setModalTab('threats')}
                  className={`flex-1 py-3 text-center border-b-2 transition-all ${
                    modalTab === 'threats' 
                      ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                      : 'border-transparent hover:text-slate-300'
                  }`}
                >
                  Defects & Security ({activeReview.bugs_found + activeReview.security_issues})
                </button>
                <button
                  onClick={() => setModalTab('optimizations')}
                  className={`flex-1 py-3 text-center border-b-2 transition-all ${
                    modalTab === 'optimizations' 
                      ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                      : 'border-transparent hover:text-slate-300'
                  }`}
                >
                  Suggestions
                </button>
                <button
                  onClick={() => setModalTab('code')}
                  className={`flex-1 py-3 text-center border-b-2 transition-all ${
                    modalTab === 'code' 
                      ? 'border-indigo-500 text-slate-100 bg-slate-900/30' 
                      : 'border-transparent hover:text-slate-300'
                  }`}
                >
                  Refactored Code
                </button>
              </div>

              {/* Body Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs leading-relaxed text-slate-300">
                {modalTab === 'summary' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-extrabold text-[10px] text-indigo-400 uppercase tracking-wider mb-1">Overview Summary</h4>
                      <p className="text-slate-300">{activeReview.ai_feedback?.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-4">
                      <div className="p-3 bg-slate-900/50 border border-slate-900 rounded-xl">
                        <span className="text-[10px] text-slate-500 uppercase font-bold">Audit Score</span>
                        <div className="flex items-center space-x-1.5 mt-1">
                          <Award className="w-4 h-4 text-indigo-400" />
                          <span className="font-extrabold text-sm text-slate-100">{activeReview.score}/10</span>
                        </div>
                      </div>
                      <div className="p-3 bg-slate-900/50 border border-slate-900 rounded-xl">
                        <span className="text-[10px] text-slate-500 uppercase font-bold">Logical Complexity</span>
                        <p className="font-extrabold text-slate-100 mt-1">{activeReview.ai_feedback?.complexity || 'Medium'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {modalTab === 'threats' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-extrabold text-red-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Security Issues ({activeReview.security_issues})</span>
                      </h4>
                      {activeReview.ai_feedback?.security_issues?.length > 0 ? (
                        <ul className="space-y-2">
                          {activeReview.ai_feedback.security_issues.map((sec, idx) => (
                            <li key={idx} className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl flex items-start space-x-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                              <span>{sec}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-slate-500 italic">No security hazards isolated.</p>
                      )}
                    </div>

                    <div>
                      <h4 className="font-extrabold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                        <Bug className="w-4 h-4" />
                        <span>Bugs & Code Anomalies ({activeReview.bugs_found})</span>
                      </h4>
                      {activeReview.ai_feedback?.bugs?.length > 0 ? (
                        <ul className="space-y-2">
                          {activeReview.ai_feedback.bugs.map((bug, idx) => (
                            <li key={idx} className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start space-x-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                              <span>{bug}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-slate-500 italic">No compile or runtime defects isolated.</p>
                      )}
                    </div>
                  </div>
                )}

                {modalTab === 'optimizations' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-extrabold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2.5">
                        <Cpu className="w-4 h-4" />
                        <span>Optimizations ({activeReview.suggestions})</span>
                      </h4>
                      {activeReview.ai_feedback?.optimizations?.length > 0 ? (
                        <ul className="space-y-2">
                          {activeReview.ai_feedback.optimizations.map((opt, idx) => (
                            <li key={idx} className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-start space-x-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                              <span>{opt}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-slate-500 italic">AST structure is optimal.</p>
                      )}
                    </div>
                  </div>
                )}

                {modalTab === 'code' && (
                  <div className="space-y-2 h-full flex flex-col">
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase">Refactored Suggestion</span>
                    <div className="flex-1 bg-slate-950 border border-slate-900 rounded-xl p-4 overflow-auto font-mono text-[11px] text-indigo-300 select-all whitespace-pre">
                      {activeReview.ai_feedback?.refactored_code || '// No suggested code refactoring adjustments available.'}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="p-4 border-t border-slate-900 flex justify-between items-center bg-slate-900/20">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center space-x-1.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download PDF Report</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleCopyReport(activeReview)}
                    className="flex items-center space-x-1 text-slate-400 hover:text-slate-200 text-xs font-bold px-3"
                  >
                    {copiedReport ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Report</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default History;
