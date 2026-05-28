import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, icon: Icon, color = 'indigo', change, loading }) => {
  const gradients = {
    indigo: 'from-indigo-500/10 to-purple-500/10 text-indigo-400 border-indigo-500/20',
    emerald: 'from-emerald-500/10 to-teal-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'from-amber-500/10 to-orange-500/10 text-amber-400 border-amber-500/20',
    red: 'from-red-500/10 to-pink-500/10 text-red-400 border-red-500/20',
    blue: 'from-blue-500/10 to-cyan-500/10 text-blue-400 border-blue-500/20',
  };

  const hoverBorders = {
    indigo: 'hover:border-indigo-500/40',
    emerald: 'hover:border-emerald-500/40',
    amber: 'hover:border-amber-500/40',
    red: 'hover:border-red-500/40',
    blue: 'hover:border-blue-500/40',
  };

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 animate-pulse">
        <div className="flex justify-between items-center mb-4">
          <div className="h-4 w-24 bg-slate-800/80 rounded"></div>
          <div className="h-10 w-10 bg-slate-800/80 rounded-xl"></div>
        </div>
        <div className="h-8 w-20 bg-slate-800/80 rounded mb-2"></div>
        <div className="h-3 w-32 bg-slate-800/80 rounded"></div>
      </div>
    );
  }

  return (
    <motion.div
      className={`glass-card rounded-2xl p-6 border border-slate-800/80 hover:shadow-glass-glow transition-all duration-300 ${hoverBorders[color]}`}
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex justify-between items-center mb-4">
        <span className="text-slate-400 text-sm font-semibold">{title}</span>
        <div className={`p-2.5 rounded-xl bg-gradient-to-br border ${gradients[color]}`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-3xl font-bold tracking-tight text-slate-100">{value}</span>
      </div>
      {change && (
        <div className="mt-2 flex items-center space-x-1.5">
          <span className={`text-xs font-bold ${change.isPositive ? 'text-emerald-400' : 'text-slate-400'}`}>
            {change.value}
          </span>
          <span className="text-slate-500 text-xs font-medium">{change.label}</span>
        </div>
      )}
    </motion.div>
  );
};

export default StatsCard;
