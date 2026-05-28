import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Sun, Moon, LogOut, Menu, X, Plus, Terminal, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, theme, toggleTheme, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="glass-panel border-b border-slate-200 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between relative z-40 transition-colors duration-200">
      {/* Brand Logo for Mobile */}
      <div className="flex items-center space-x-3 md:hidden">
        <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          <Terminal className="w-5 h-5" />
        </div>
        <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-650 to-purple-650 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
          ReviewerAI
        </span>
      </div>

      {/* Welcome Message for Desktop */}
      <div className="hidden md:block">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Welcome back, <span className="bg-gradient-to-r from-indigo-650 to-purple-650 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">{user?.full_name || 'Developer'}</span>!
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Here is your code quality overview.</p>
      </div>

      {/* Action items */}
      <div className="flex items-center space-x-2.5">
        <button
          onClick={() => navigate('/upload')}
          className="hidden sm:flex items-center space-x-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>New Review</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-100/60 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all duration-200"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-100/60 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all duration-200"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Responsive mobile menu overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="absolute top-[100%] left-0 right-0 glass-panel border-b border-slate-200 dark:border-slate-800 p-5 flex flex-col space-y-4 md:hidden shadow-2xl"
          >
            <div className="flex items-center space-x-3 p-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="w-10 h-10 rounded-full bg-indigo-550/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{user?.full_name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
            
            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-650 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 px-2 py-1">Dashboard</Link>
            <Link to="/upload" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-650 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 px-2 py-1">New Review</Link>
            <Link to="/history" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-650 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 px-2 py-1">Review History</Link>
            <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-650 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 px-2 py-1">Profile Settings</Link>
            
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-sm font-bold text-red-500 dark:text-red-400 border-t border-slate-100 dark:border-slate-800/80 pt-4 w-full text-left px-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
