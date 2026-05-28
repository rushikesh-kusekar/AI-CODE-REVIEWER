import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Code, ShieldAlert, Award, Star, Trash2, Edit3, Eye, Check, X } from 'lucide-react';

const ReviewCard = ({ review, onView, onDelete, onEditTitle, onToggleBookmark }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newTitle, setNewTitle] = useState(review.title);

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 6) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-red-400 bg-red-500/10 border-red-500/20';
  };

  const handleSaveTitle = (e) => {
    e.preventDefault();
    if (newTitle.trim() && newTitle.trim() !== review.title) {
      onEditTitle(review.id, newTitle.trim());
    }
    setIsEditing(false);
  };

  return (
    <motion.div
      layout
      className="glass-card rounded-2xl p-5 border border-slate-800/80 hover:border-slate-700/80 hover:shadow-glass-glow transition-all duration-300"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0 mr-3">
          {isEditing ? (
            <form onSubmit={handleSaveTitle} className="flex items-center space-x-1.5 mt-1">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="glass-input text-xs py-1 px-2.5 w-full border-slate-700 bg-slate-900/80"
                autoFocus
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <h3 
              className="text-base font-bold text-slate-200 truncate hover:text-indigo-400 cursor-pointer transition-colors"
              onClick={() => onView(review)}
            >
              {review.title}
            </h3>
          )}
          
          <div className="flex items-center space-x-3 mt-2 text-xs text-slate-400 font-medium">
            <span className="flex items-center space-x-1 bg-slate-900/60 border border-slate-800/80 px-2 py-0.5 rounded-md">
              <Code className="w-3 h-3 text-indigo-400" />
              <span>{review.language}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-slate-500" />
              <span>{new Date(review.created_at).toLocaleDateString()}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => onToggleBookmark(review.id)}
            className={`p-1.5 rounded-lg border transition-all duration-200 ${
              review.is_bookmarked
                ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                : 'text-slate-500 border-slate-800/80 hover:text-amber-400 hover:bg-amber-500/5'
            }`}
            title={review.is_bookmarked ? 'Remove Bookmark' : 'Bookmark Report'}
          >
            <Star className={`w-3.5 h-3.5 ${review.is_bookmarked ? 'fill-current' : ''}`} />
          </button>
          
          <button
            onClick={() => setIsEditing(true)}
            className="p-1.5 rounded-lg border border-slate-800/80 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all duration-200"
            title="Edit Title"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onDelete(review.id)}
            className="p-1.5 rounded-lg border border-slate-800/80 text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition-all duration-200"
            title="Delete Report"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/60 pt-3.5">
        <div className="flex items-center space-x-2">
          <div className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${getScoreColor(review.score)}`}>
            Score: {review.score}/10
          </div>
          {review.security_issues > 0 && (
            <div className="flex items-center space-x-1 text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full text-[10px] font-extrabold">
              <ShieldAlert className="w-3 h-3 animate-pulse" />
              <span>{review.security_issues} Vulnerability</span>
            </div>
          )}
        </div>

        <button
          onClick={() => onView(review)}
          className="flex items-center space-x-1 text-xs text-indigo-400 hover:text-indigo-300 font-bold transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Full Report</span>
        </button>
      </div>
    </motion.div>
  );
};

export default ReviewCard;
