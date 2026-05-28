import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  User, 
  Lock, 
  Key, 
  Sun, 
  Moon, 
  Check, 
  AlertCircle, 
  Terminal,
  Camera,
  LogOut
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';

const avatarOptions = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&h=100&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&h=100&q=80'
];

const Settings = () => {
  const { user, theme, toggleTheme, updateProfile, logout } = useAuth();
  const [activePanel, setActivePanel] = useState('profile');
  
  // Feedback messages
  const [profileMsg, setProfileMsg] = useState({ text: '', error: false });
  const [passwordMsg, setPasswordMsg] = useState({ text: '', error: false });
  const [devMsg, setDevMsg] = useState({ text: '', error: false });

  // Developer API Key Override
  const [apiKeyOverride, setApiKeyOverride] = useState(localStorage.getItem('groq_api_key_override') || '');

  const { register: profileReg, handleSubmit: handleProfileSubmit, formState: { errors: profileErr } } = useForm({
    defaultValues: {
      fullName: user?.full_name || '',
      email: user?.email || '',
      avatar: user?.avatar || avatarOptions[0]
    }
  });

  const { register: passwordReg, handleSubmit: handlePasswordSubmit, watch, reset: resetPassword, formState: { errors: passwordErr } } = useForm();
  const newPasswordVal = watch('newPassword', '');

  const onProfileUpdate = async (data) => {
    setProfileMsg({ text: '', error: false });
    const payload = {
      full_name: data.fullName,
      email: data.email,
      avatar: data.avatar
    };
    const result = await updateProfile(payload);
    if (result.success) {
      setProfileMsg({ text: 'Profile details updated successfully.', error: false });
    } else {
      setProfileMsg({ text: result.error, error: true });
    }
  };

  const onPasswordUpdate = async (data) => {
    setPasswordMsg({ text: '', error: false });
    try {
      await api.put('/api/users/change-password', {
        old_password: data.oldPassword,
        new_password: data.newPassword
      });
      setPasswordMsg({ text: 'Password updated successfully.', error: false });
      resetPassword();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to change password. Old password might be incorrect.';
      setPasswordMsg({ text: msg, error: true });
    }
  };

  const saveDevSettings = (e) => {
    e.preventDefault();
    setDevMsg({ text: '', error: false });
    localStorage.setItem('groq_api_key_override', apiKeyOverride);
    setDevMsg({ text: 'Sandbox API override options saved locally.', error: false });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Settings Console</h1>
        <p className="text-slate-400 text-xs mt-1">Configure profile details, security access, and developer keys.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar panel */}
        <div className="md:col-span-4 glass-panel rounded-2xl p-4 border border-slate-800/80 space-y-1">
          <button
            onClick={() => setActivePanel('profile')}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-150 w-full text-left font-bold text-xs ${
              activePanel === 'profile'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                : 'hover:bg-slate-900/40 text-slate-400 border border-transparent'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile Details</span>
          </button>
          <button
            onClick={() => setActivePanel('security')}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-150 w-full text-left font-bold text-xs ${
              activePanel === 'security'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                : 'hover:bg-slate-900/40 text-slate-400 border border-transparent'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Access & Security</span>
          </button>
          <button
            onClick={() => setActivePanel('developer')}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-150 w-full text-left font-bold text-xs ${
              activePanel === 'developer'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                : 'hover:bg-slate-900/40 text-slate-400 border border-transparent'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Developer Keys</span>
          </button>
          
          <div className="border-t border-slate-900 my-4 pt-3 flex flex-col space-y-2">
            {/* Quick theme toggler in panel */}
            <div className="flex justify-between items-center px-4 py-2 text-xs font-semibold text-slate-400">
              <span>Color Theme</span>
              <button 
                onClick={toggleTheme}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 hover:text-indigo-300"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Action Panel Sheet */}
        <div className="md:col-span-8">
          {/* PROFILE PANEL */}
          {activePanel === 'profile' && (
            <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="glass-panel rounded-2xl p-6 border border-slate-800/80 space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-200">Profile Details</h3>
                <p className="text-slate-400 text-xs mt-0.5">Customize how your details display across commits.</p>
              </div>

              {profileMsg.text && (
                <div className={`p-4 rounded-xl text-xs font-bold flex items-center space-x-2 border ${
                  profileMsg.error 
                    ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}>
                  {profileMsg.error ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              {/* Avatar Selector */}
              <div className="space-y-2">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Choose Avatar</label>
                <div className="flex items-center space-x-3.5">
                  {avatarOptions.map((url) => (
                    <label key={url} className="relative cursor-pointer group">
                      <input
                        type="radio"
                        value={url}
                        {...profileReg('avatar')}
                        className="peer sr-only"
                      />
                      <img
                        src={url}
                        alt="avatar option"
                        className="w-12 h-12 rounded-full border-2 border-transparent peer-checked:border-indigo-500 group-hover:scale-105 transition-all"
                      />
                      <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 peer-checked:opacity-100 flex items-center justify-center transition-opacity">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Full Display Name</label>
                <input
                  type="text"
                  {...profileReg('fullName', { required: 'Name is required' })}
                  className="glass-input text-xs py-2.5 bg-slate-900/50"
                />
                {profileErr.fullName && <span className="text-xs text-rose-500">{profileErr.fullName.message}</span>}
              </div>

              {/* Email */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Authenticated Email</label>
                <input
                  type="email"
                  {...profileReg('email', { 
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Please enter a valid email address' }
                  })}
                  className="glass-input text-xs py-2.5 bg-slate-900/50"
                />
                {profileErr.email && <span className="text-xs text-rose-500">{profileErr.email.message}</span>}
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all"
              >
                Save Details
              </button>
            </form>
          )}

          {/* SECURITY PANEL */}
          {activePanel === 'security' && (
            <form onSubmit={handlePasswordSubmit(onPasswordUpdate)} className="glass-panel rounded-2xl p-6 border border-slate-800/80 space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-200">Access & Security</h3>
                <p className="text-slate-400 text-xs mt-0.5">Revoke tokens or modify password security parameters.</p>
              </div>

              {passwordMsg.text && (
                <div className={`p-4 rounded-xl text-xs font-bold flex items-center space-x-2 border ${
                  passwordMsg.error 
                    ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}>
                  {passwordMsg.error ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  <span>{passwordMsg.text}</span>
                </div>
              )}

              {/* Old password */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Current Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...passwordReg('oldPassword', { required: 'Old password is required' })}
                  className="glass-input text-xs py-2.5 bg-slate-900/50"
                />
                {passwordErr.oldPassword && <span className="text-xs text-rose-500">{passwordErr.oldPassword.message}</span>}
              </div>

              {/* New password */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...passwordReg('newPassword', { 
                    required: 'New password is required',
                    minLength: { value: 8, message: 'Password must be at least 8 characters' }
                  })}
                  className="glass-input text-xs py-2.5 bg-slate-900/50"
                />
                {passwordErr.newPassword && <span className="text-xs text-rose-500">{passwordErr.newPassword.message}</span>}
              </div>

              {/* Confirm new password */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...passwordReg('confirmNewPassword', { 
                    required: 'Verify new password selection',
                    validate: (val) => val === newPasswordVal || 'Passwords do not match'
                  })}
                  className="glass-input text-xs py-2.5 bg-slate-900/50"
                />
                {passwordErr.confirmNewPassword && <span className="text-xs text-rose-500">{passwordErr.confirmNewPassword.message}</span>}
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all"
              >
                Update Password
              </button>
            </form>
          )}

          {/* DEVELOPER PANEL */}
          {activePanel === 'developer' && (
            <form onSubmit={saveDevSettings} className="glass-panel rounded-2xl p-6 border border-slate-800/80 space-y-5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-slate-200">Developer Settings</h3>
                  <p className="text-slate-400 text-xs mt-0.5">Integrate overrides or inject credentials locally.</p>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Terminal className="w-5 h-5" />
                </div>
              </div>

              {devMsg.text && (
                <div className="p-4 rounded-xl text-xs font-bold flex items-center space-x-2 border bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
                  <Check className="w-4 h-4" />
                  <span>{devMsg.text}</span>
                </div>
              )}

              <div className="flex flex-col space-y-1.5">
                <label className="text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">Local Groq API Key Override</label>
                <input
                  type="password"
                  placeholder="gsk_••••••••••••••••••••••••"
                  value={apiKeyOverride}
                  onChange={(e) => setApiKeyOverride(e.target.value)}
                  className="glass-input text-xs py-2.5 bg-slate-900/50"
                />
                <span className="text-[10px] text-slate-500 leading-normal">
                  Overriding this stores the key locally in your browser's local storage. This is ideal if the backend is hosted without a GROQ_API_KEY environment variable.
                </span>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all"
              >
                Save Developer Key
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
