import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Terminal, ArrowRight, ShieldAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    const result = await login(data.email, data.password);
    setLoading(false);
    
    if (result.success) {
      if (data.rememberMe) {
        localStorage.setItem('rememberedEmail', data.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen w-screen flex bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

      {/* Left side: Premium Animated Illustration */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-slate-900/40 border-r border-slate-900 relative">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Terminal className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-xl bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            ReviewerAI
          </span>
        </div>

        {/* Dynamic Canvas / Illustration */}
        <div className="flex-1 flex flex-col justify-center items-center py-10 relative">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-80 h-80 relative flex items-center justify-center"
          >
            {/* Glowing Orb */}
            <div className="absolute w-64 h-64 rounded-full bg-indigo-500/10 blur-[60px] animate-pulse" />
            
            {/* Floating UI Elements */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute top-10 left-4 glass-card p-4 rounded-xl border border-slate-800 flex items-center space-x-3 shadow-lg"
            >
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <div className="text-xs font-semibold text-slate-300">Code Optimization +24%</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
              className="absolute bottom-12 right-2 glass-card p-4 rounded-xl border border-slate-850 flex items-center space-x-3 shadow-lg"
            >
              <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
              <div className="text-xs font-semibold text-slate-300">2 Security Threats Isolated</div>
            </motion.div>

            {/* Core Box */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="w-48 h-48 border border-dashed border-indigo-500/30 rounded-full flex items-center justify-center"
            >
              <div className="w-40 h-40 border border-dashed border-purple-500/20 rounded-full flex items-center justify-center" />
            </motion.div>
            <div className="absolute glass-card w-24 h-24 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-2xl">
              <Terminal className="w-10 h-10 text-indigo-400" />
            </div>
          </motion.div>

          <div className="text-center max-w-md mt-6">
            <h1 className="text-2xl font-bold text-slate-200">AI-Powered Production Code Reviews</h1>
            <p className="text-slate-400 text-sm mt-2">
              Locate bugs, secure endpoints, and optimize latency before pushing your builds to deployment.
            </p>
          </div>
        </div>

        <div className="text-slate-500 text-xs font-medium">
          © {new Date().getFullYear()} ReviewerAI. All rights reserved.
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md flex flex-col space-y-6"
        >
          {/* Logo for mobile */}
          <div className="flex items-center space-x-2.5 lg:hidden mb-4">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Terminal className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              ReviewerAI
            </span>
          </div>

          <div>
            <h2 className="text-3xl font-extrabold text-slate-100">Welcome back</h2>
            <p className="text-slate-400 text-sm mt-1.5">Sign in to your account to review and audit code.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center space-x-3 text-rose-400 text-sm"
            >
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-300 text-xs font-bold uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  defaultValue={localStorage.getItem('rememberedEmail') || ''}
                  placeholder="name@company.com"
                  {...register('email', { 
                    required: 'Email address is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Please enter a valid email address' }
                  })}
                  className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              {errors.email && <span className="text-xs text-rose-500">{errors.email.message}</span>}
            </div>

            {/* Password Field */}
            <div className="flex flex-col space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-slate-300 text-xs font-bold uppercase tracking-wider">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
                  className="glass-input w-full pl-10 pr-10 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-rose-500">{errors.password.message}</span>}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between py-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked={!!localStorage.getItem('rememberedEmail')}
                  {...register('rememberMe')}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-950"
                />
                <span className="text-xs text-slate-400 font-semibold select-none">Remember my email</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-slate-400 text-xs text-center font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
