import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatsCard from '../components/StatsCard';
import Loader from '../components/Loader';
import { 
  FileText, 
  ShieldAlert, 
  Cpu, 
  Award, 
  Search, 
  Plus, 
  ArrowUpRight, 
  Code,
  AlertTriangle,
  Bookmark
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total_reviews: 0,
    total_security_issues: 0,
    total_optimized: 0,
    total_bugs: 0,
    average_score: 0.0,
    language_stats: [],
    trends: []
  });
  const [recentReviews, setRecentReviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const statsRes = await api.get('/api/reviews/analytics/dashboard');
        setStats(statsRes.data);

        const reviewsRes = await api.get('/api/reviews/all?page=1&limit=5');
        setRecentReviews(reviewsRes.data.reviews || []);
      } catch (error) {
        console.error("Error fetching dashboard statistics", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredReviews = recentReviews.filter(review => 
    review.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    review.language.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pieData = [
    { name: 'Bugs', value: stats.total_bugs, color: '#EF4444' },
    { name: 'Security', value: stats.total_security_issues, color: '#F59E0B' },
    { name: 'Optimizations', value: stats.total_optimized, color: '#10B981' }
  ].filter(item => item.value > 0);

  const issueDistributionData = pieData.length > 0 ? pieData : [
    { name: 'Healthy Codebase', value: 1, color: '#6366F1' }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header for mobile */}
      <div className="md:hidden flex justify-between items-center mb-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Analytics & recent reviews overview.</p>
        </div>
        <button
          onClick={() => navigate('/upload')}
          className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Total Reviews"
          value={stats.total_reviews}
          icon={FileText}
          color="indigo"
          loading={loading}
          change={{ value: '+100%', label: 'all time', isPositive: true }}
        />
        <StatsCard
          title="Security Issues"
          value={stats.total_security_issues}
          icon={ShieldAlert}
          color="red"
          loading={loading}
          change={{ 
            value: stats.total_security_issues > 0 ? 'Needs attention' : 'Clean scan', 
            label: '', 
            isPositive: stats.total_security_issues === 0 
          }}
        />
        <StatsCard
          title="Optimizations Offered"
          value={stats.total_optimized}
          icon={Cpu}
          color="emerald"
          loading={loading}
          change={{ value: 'Refactor recommendations', label: '', isPositive: true }}
        />
        <StatsCard
          title="Average Score"
          value={`${stats.average_score}/10`}
          icon={Award}
          color="amber"
          loading={loading}
          change={{ 
            value: stats.average_score >= 8.0 ? 'Excellent quality' : (stats.average_score >= 6.0 ? 'Average quality' : 'Needs refactoring'), 
            label: '', 
            isPositive: stats.average_score >= 8.0 
          }}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Code Quality Trend Line Chart */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Code Quality Trends</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400">Score variations across review timelines.</p>
            </div>
            <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
              Score History
            </span>
          </div>

          <div className="h-72 w-full">
            {loading ? (
              <div className="h-full w-full flex items-center justify-center bg-slate-100/50 dark:bg-slate-900/10 animate-pulse rounded-xl">
                <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            ) : stats.trends && stats.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.trends} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.03)" className="dark:stroke-white/5" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 10]} stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderColor: 'rgba(255,255,255,0.1)', 
                      borderRadius: '12px',
                      color: '#f8fafc' 
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
                  <Line 
                    name="AI Score" 
                    type="monotone" 
                    dataKey="avg_score" 
                    stroke="#6366F1" 
                    strokeWidth={3} 
                    dot={{ fill: '#6366F1', strokeWidth: 1 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-slate-550 dark:text-slate-500 space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <Code className="w-8 h-8 text-slate-400 dark:text-slate-600" />
                <span className="text-xs">No analytics data available yet. Create your first code review!</span>
              </div>
            )}
          </div>
        </div>

        {/* Issue Type breakdown Pie Chart */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80">
          <div className="mb-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Issues Identified</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400">Proportional load of bugs, security, and opts.</p>
          </div>

          <div className="h-56 w-full flex justify-center items-center relative">
            {loading ? (
              <div className="h-32 w-32 rounded-full border-4 border-slate-200 dark:border-slate-800/60 border-t-transparent animate-spin"></div>
            ) : stats.total_reviews === 0 ? (
              <div className="text-slate-550 dark:text-slate-500 text-xs flex flex-col items-center space-y-2">
                <AlertTriangle className="w-8 h-8 text-slate-400 dark:text-slate-600" />
                <span>Healthy codebase</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={issueDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {issueDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderColor: 'rgba(255,255,255,0.1)', 
                      borderRadius: '12px',
                      color: '#f8fafc' 
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Custom Legends */}
          {!loading && stats.total_reviews > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] text-center font-bold">
              <div className="flex flex-col items-center">
                <div className="w-2.5 h-2.5 rounded bg-red-500 mb-1" />
                <span className="text-slate-500 dark:text-slate-400">Bugs</span>
                <span className="text-slate-800 dark:text-slate-200 text-xs mt-0.5">{stats.total_bugs}</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-2.5 h-2.5 rounded bg-amber-500 mb-1" />
                <span className="text-slate-500 dark:text-slate-400">Security</span>
                <span className="text-slate-800 dark:text-slate-200 text-xs mt-0.5">{stats.total_security_issues}</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-2.5 h-2.5 rounded bg-emerald-500 mb-1" />
                <span className="text-slate-500 dark:text-slate-400">Optimizations</span>
                <span className="text-slate-800 dark:text-slate-200 text-xs mt-0.5">{stats.total_optimized}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Reviews Table */}
      <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800/80 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Recent Audit Reviews</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400">Your latest file logs processed by AI Reviewer.</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-550 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Search recent audits..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="glass-input pl-10 pr-4 py-2 w-full text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center">
              <Loader size="md" text="Loading details..." />
            </div>
          ) : filteredReviews.length > 0 ? (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/60 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider font-extrabold border-b border-slate-200 dark:border-slate-850">
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Language</th>
                  <th className="px-6 py-4">Vulnerabilities</th>
                  <th className="px-6 py-4">Bugs</th>
                  <th className="px-6 py-4">Quality Score</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-850">
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/30 transition-colors group">
                    <td className="px-6 py-4.5 font-bold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                      <div className="flex items-center space-x-2">
                        {review.is_bookmarked && <Bookmark className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" />}
                        <span>{review.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <Code className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                        <span>{review.language}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className={`font-semibold text-xs ${review.security_issues > 0 ? 'text-red-500 dark:text-red-400 font-bold' : 'text-slate-550 dark:text-slate-400'}`}>
                        {review.security_issues} issues
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className={`font-semibold text-xs ${review.bugs_found > 0 ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-slate-550 dark:text-slate-400'}`}>
                        {review.bugs_found} defects
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${review.score >= 8 ? 'bg-emerald-500' : (review.score >= 6 ? 'bg-amber-500' : 'bg-rose-500')}`} 
                            style={{ width: `${review.score * 10}%` }}
                          />
                        </div>
                        <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200">{review.score}/10</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <button
                        onClick={() => navigate('/history')}
                        className="p-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-bold text-xs inline-flex items-center space-x-1"
                      >
                        <span>View</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center text-slate-500 flex flex-col items-center space-y-2">
              <Code className="w-10 h-10 text-slate-400 dark:text-slate-700" />
              <p className="text-xs font-medium">No reviews logged yet. Submit manual code or files to get started.</p>
              <button
                onClick={() => navigate('/upload')}
                className="mt-2 text-indigo-650 dark:text-indigo-400 hover:text-indigo-500 font-bold text-xs"
              >
                Create standard review
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
