import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Terminal, ArrowRight, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Register = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState('');
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  
  const watchPassword = watch('password', '');

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    const result = await signup(data.fullName, data.email, data.password);
    setLoading(false);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  const calculatePasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: 'Very Weak', color: 'bg-slate-800' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500/80 w-1/4' };
    if (score === 2) return { score, label: 'Fair', color: 'bg-orange-500/80 w-2/4' };
    if (score === 3) return { score, label: 'Good', color: 'bg-amber-500/80 w-3/4' };
    return { score, label: 'Strong', color: 'bg-emerald-500/80 w-full' };
  };

  const strength = calculatePasswordStrength(watchPassword);

  return (
    <div className="min-h-screen w-screen flex bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* Background glow filters */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

      {/* Left side illustration (mirrors login for brand unity) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-slate-900/40 border-r border-slate-900 relative">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Terminal className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-xl bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            ReviewerAI
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center py-10">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-80 h-80 relative flex items-center justify-center"
          >
            <div className="absolute w-64 h-64 rounded-full bg-purple-500/10 blur-[60px] animate-pulse" />
            
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut" }}
              className="absolute top-12 right-2 glass-card p-4 rounded-xl border border-slate-800 flex items-center space-x-3 shadow-lg"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
              <div className="text-xs font-semibold text-slate-300">Clean Architecture Verified</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3.8, ease: "easeInOut" }}
              className="absolute bottom-10 left-6 glass-card p-4 rounded-xl border border-slate-850 flex items-center space-x-3 shadow-lg"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <div className="text-xs font-semibold text-slate-300">FastAPI API Key Encrypted</div>
            </motion.div>

            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
              className="w-48 h-48 border border-dashed border-purple-500/30 rounded-full flex items-center justify-center"
            >
              <div className="w-40 h-40 border border-dashed border-indigo-500/20 rounded-full flex items-center justify-center" />
            </motion.div>
            <div className="absolute glass-card w-24 h-24 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-2xl">
              <Terminal className="w-10 h-10 text-purple-400" />
            </div>
          </motion.div>

          <div className="text-center max-w-md mt-6">
            <h1 className="text-2xl font-bold text-slate-200">Start auditing in seconds</h1>
            <p className="text-slate-400 text-sm mt-2">
              Join thousands of developers using automated AI tooling to ship robust and error-free applications.
            </p>
          </div>
        </div>

        <div className="text-slate-500 text-xs font-medium">
          © {new Date().getFullYear()} ReviewerAI. All rights reserved.
        </div>
      </div>

      {/* Right side: Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md flex flex-col space-y-5"
        >
          {/* Logo for mobile */}
          <div className="flex items-center space-x-2.5 lg:hidden mb-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Terminal className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              ReviewerAI
            </span>
          </div>

          <div>
            <h2 className="text-3xl font-extrabold text-slate-100">Create account</h2>
            <p className="text-slate-400 text-sm mt-1">Get started with a free sandbox developer account.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center space-x-3 text-rose-400 text-xs"
            >
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            {/* Full Name */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-300 text-xs font-bold uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="John Doe"
                  {...register('fullName', { required: 'Name is required' })}
                  className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              {errors.fullName && <span className="text-xs text-rose-500">{errors.fullName.message}</span>}
            </div>

            {/* Email Address */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-300 text-xs font-bold uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  placeholder="john@example.com"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Please enter a valid email address' }
                  })}
                  className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              {errors.email && <span className="text-xs text-rose-500">{errors.email.message}</span>}
            </div>

            {/* Password */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-300 text-xs font-bold uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Password must be at least 8 characters' }
                  })}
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
              
              {/* Strength Indicator */}
              {watchPassword && (
                <div className="mt-1">
                  <div className="flex justify-between items-center mb-1 text-[10px] font-bold text-slate-400">
                    <span>Password Strength:</span>
                    <span className="text-slate-300">{strength.label}</span>
                  </div>
                  <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${strength.color}`} />
                  </div>
                </div>
              )}
              {errors.password && <span className="text-xs text-rose-500">{errors.password.message}</span>}
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-slate-300 text-xs font-bold uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('confirmPassword', { 
                    required: 'Confirm your password',
                    validate: (value) => value === watchPassword || 'Passwords do not match'
                  })}
                  className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              {errors.confirmPassword && <span className="text-xs text-rose-500">{errors.confirmPassword.message}</span>}
            </div>

            {/* Register button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-slate-400 text-xs text-center font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
              Sign In
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
