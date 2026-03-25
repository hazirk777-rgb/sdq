/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  ArrowLeft, 
  MoreVertical, 
  Trash2, 
  Edit2, 
  Share2, 
  Wallet,
  TrendingDown,
  ChevronDown,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  RefreshCw,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Settings,
  Cloud,
  Database,
  Check,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction, TransactionStatus, ConversionType, DateFilter, UserProfile } from './types';
import { supabase } from './supabase';

// Helper to format currency
const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount).replace(currency, currency + ' ');
};

interface TransactionCardProps {
  key?: React.Key;
  transaction: Transaction;
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
}

function TransactionCard({ 
  transaction, 
  onEdit, 
  onDelete, 
  onShare 
}: TransactionCardProps) {
  const fromCurrency = transaction.conversionType.split(' ')[0];
  const toCurrency = transaction.conversionType.split(' ')[2];

  const statusStyles = {
    Pending: {
      bg: 'bg-[#fefce8]',
      text: 'text-[#854d0e]',
      dot: 'bg-yellow-500'
    },
    Completed: {
      bg: 'bg-[#f0fdf4]',
      text: 'text-[#166534]',
      dot: 'bg-green-500'
    },
    Cancelled: {
      bg: 'bg-[#fef2f2]',
      text: 'text-[#991b1b]',
      dot: 'bg-red-500'
    }
  };

  const style = statusStyles[transaction.status];

  const formattedDate = new Date(transaction.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white border border-[#e2e8f0] rounded-3xl p-5 shadow-sm space-y-5"
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-[#1e293b]">{transaction.transactionId}</h3>
          <p className="text-sm font-medium text-[#94a3b8]">{formattedDate}</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${style.bg} ${style.text}`}>
          <div className={`w-2 h-2 rounded-full ${style.dot}`} />
          <span className="text-xs font-bold">{transaction.status}</span>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-y-4 pt-4 border-t border-[#f1f5f9]">
        <div>
          <p className="text-xs font-medium text-[#94a3b8] mb-1">Sent By</p>
          <p className="text-base font-bold text-[#334155]">{transaction.sentBy}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#94a3b8] mb-1">Received By</p>
          <p className="text-base font-bold text-[#334155]">{transaction.receivedBy}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#94a3b8] mb-1">Contact</p>
          <p className="text-base font-bold text-[#334155]">{transaction.contactNumber}</p>
        </div>
      </div>

      {/* Conversion Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#f0fdfa] text-[#0d9488] rounded-lg border border-[#ccfbf1]">
        <RefreshCw size={14} />
        <span className="text-xs font-bold">{transaction.conversionType}</span>
      </div>

      {/* Data Box */}
      <div className="bg-[#f8fafc] rounded-2xl p-4 grid grid-cols-3 gap-2">
        <div className="border-r border-[#e2e8f0] pr-2">
          <p className="text-[10px] font-medium text-[#94a3b8] uppercase mb-1">Amount</p>
          <p className="text-sm font-bold text-[#0d9488]">{fromCurrency} {transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="border-r border-[#e2e8f0] px-2 text-center">
          <p className="text-[10px] font-medium text-[#94a3b8] uppercase mb-1">Rate</p>
          <p className="text-sm font-bold text-[#334155]">{transaction.rate.toFixed(2)}</p>
        </div>
        <div className="pl-2 text-right">
          <p className="text-[10px] font-medium text-[#94a3b8] uppercase mb-1">Total</p>
          <p className="text-sm font-bold text-[#0d9488]">{toCurrency} {transaction.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-3 gap-2 pt-2">
        <button 
          onClick={onEdit}
          className="flex flex-col items-center justify-center gap-1 py-2 bg-[#f0fdfa] text-[#0d9488] rounded-xl font-bold border border-[#ccfbf1] active:scale-95 transition-all text-[10px]"
        >
          <Edit2 size={16} />
          Edit
        </button>
        <button 
          onClick={onDelete}
          className="flex flex-col items-center justify-center gap-1 py-2 bg-[#fef2f2] text-[#ef4444] rounded-xl font-bold border border-[#fee2e2] active:scale-95 transition-all text-[10px]"
        >
          <Trash2 size={16} />
          Delete
        </button>
        <button 
          onClick={onShare}
          className="flex flex-col items-center justify-center gap-1 py-2 bg-[#f0f9ff] text-[#0284c7] rounded-xl font-bold border border-[#bae6fd] active:scale-95 transition-all text-[10px]"
        >
          <Share2 size={16} />
          WhatsApp
        </button>
      </div>
    </motion.div>
  );
}

interface DetailedViewProps {
  onBack: () => void;
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
  onShare: (t: Transaction) => void;
}

const DetailedView: React.FC<DetailedViewProps> = ({ onBack, transactions, onEdit, onDelete, onShare }) => {
  const [localDateFilter, setLocalDateFilter] = useState<DateFilter>('All');

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const now = new Date();
      const tDate = new Date(t.date);
      if (localDateFilter === 'Daily') {
        const oneDayAgo = new Date();
        oneDayAgo.setHours(now.getHours() - 24);
        return tDate >= oneDayAgo;
      } else if (localDateFilter === 'Weekly') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);
        return tDate >= sevenDaysAgo;
      } else if (localDateFilter === 'Monthly') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        return tDate >= thirtyDaysAgo;
      } else if (localDateFilter === 'Yearly') {
        const threeSixtyFiveDaysAgo = new Date();
        threeSixtyFiveDaysAgo.setDate(now.getDate() - 365);
        return tDate >= threeSixtyFiveDaysAgo;
      }
      return true;
    });
  }, [transactions, localDateFilter]);

  const aedToPkrList = filtered.filter(t => t.conversionType === 'AED → PKR');
  const pkrToAedList = filtered.filter(t => t.conversionType === 'PKR → AED');

  const aedToPkrTotal = aedToPkrList
    .filter(t => t.status !== 'Cancelled')
    .reduce((sum, t) => sum + t.total, 0);

  const pkrToAedTotal = pkrToAedList
    .filter(t => t.status !== 'Cancelled')
    .reduce((sum, t) => sum + t.total, 0);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-2xl mx-auto min-h-screen bg-white"
    >
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 px-4 py-4 flex items-center border-b border-[#f1f5f9]">
        <button onClick={onBack} className="p-2 hover:bg-[#f1f5f9] rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold mr-10">
          Detailed View
        </h1>
      </div>

      <div className="p-6 space-y-12 pb-32">
        {/* Date Filters */}
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-widest px-1">Filter by Date</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {['All', 'Daily', 'Weekly', 'Monthly', 'Yearly'].map((d) => (
              <button
                key={d}
                onClick={() => setLocalDateFilter(d as any)}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  localDateFilter === d 
                    ? 'bg-[#ff7e1d] text-white shadow-md shadow-orange-100' 
                    : 'bg-[#f8fafc] border border-[#e2e8f0] text-[#64748b]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Section 1: AED -> PKR */}
        <div className="space-y-6">
          <div className="flex justify-between items-end border-b-2 border-[#0d9488]/20 pb-2">
            <div>
              <h3 className="text-lg font-bold text-[#0d9488]">AED → PKR</h3>
              <p className="text-[10px] text-[#64748b] font-medium">Total PKR from AED</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Total</p>
              <p className="text-xl font-black text-[#0d9488]">PKR {aedToPkrTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          {aedToPkrList.length === 0 ? (
            <p className="text-center py-8 text-[#94a3b8] text-sm italic">No transactions found</p>
          ) : (
            <div className="space-y-4">
              {aedToPkrList.map(t => (
                <TransactionCard 
                  key={t.id}
                  transaction={t}
                  onEdit={() => onEdit(t)}
                  onDelete={() => onDelete(t)}
                  onShare={() => onShare(t)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Section 2: PKR -> AED */}
        <div className="space-y-6">
          <div className="flex justify-between items-end border-b-2 border-[#166534]/20 pb-2">
            <div>
              <h3 className="text-lg font-bold text-[#166534]">PKR → AED</h3>
              <p className="text-[10px] text-[#64748b] font-medium">Total AED from PKR</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Total</p>
              <p className="text-xl font-black text-[#166534]">AED {pkrToAedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          {pkrToAedList.length === 0 ? (
            <p className="text-center py-8 text-[#94a3b8] text-sm italic">No transactions found</p>
          ) : (
            <div className="space-y-4">
              {pkrToAedList.map(t => (
                <TransactionCard 
                  key={t.id}
                  transaction={t}
                  onEdit={() => onEdit(t)}
                  onDelete={() => onDelete(t)}
                  onShare={() => onShare(t)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

interface LoginPageProps {
  onLogin: (user: UserProfile) => void;
  onGoToSignup: () => void;
  message?: string;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onGoToSignup, message }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  useEffect(() => {
    if (message === 'RECOVERY_MODE') {
      setIsUpdateMode(true);
    }
  }, [message]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isUpdateMode) {
        const { error: updateError } = await supabase.auth.updateUser({
          password: password
        });
        
        if (updateError) {
          setError(updateError.message);
        } else {
          setSuccess('Password updated successfully! You can now login.');
          setIsUpdateMode(false);
          setPassword('');
          await supabase.auth.signOut(); // Clear the recovery session
        }
        setLoading(false);
        return;
      }

      if (isResetMode) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        
        if (resetError) {
          setError(resetError.message);
        } else {
          setSuccess('Password reset email sent, please check your email');
        }
        setLoading(false);
        return;
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setLoading(false);
        if (authError.message.includes('Invalid login credentials')) {
          onGoToSignup();
          return;
        } else if (authError.message.includes('Email not confirmed')) {
          setError('Please confirm your email address.');
        } else if (authError.status === 400) {
          setError('Incorrect password. Please try again.');
        } else {
          setError('Check internet connection or try again.');
        }
        return;
      }

      if (data.user) {
        onLogin({
          id: data.user.id,
          fullName: data.user.user_metadata?.full_name || 'User',
          email: data.user.email || '',
          createdAt: data.user.created_at
        });
      }
    } catch (err) {
      setError('Check internet connection.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-[#ff7e1d] rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-orange-100">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-[#0f172a]">
            {isUpdateMode ? 'Update Password' : isResetMode ? 'Reset Password' : 'Welcome Back'}
          </h1>
          <p className="text-sm text-[#64748b]">
            {isUpdateMode ? 'Enter your new password below' : isResetMode ? 'Enter your email to receive a reset link' : 'Login to manage your transactions'}
          </p>
        </div>

        {(message && message !== 'RECOVERY_MODE' || success) && (
          <div className="bg-blue-50 text-blue-600 p-3 rounded-xl text-xs font-bold text-center border border-blue-100">
            {success || message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isUpdateMode && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider px-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
              </div>
            </div>
          )}

          {(isUpdateMode || !isResetMode) && (
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">
                  {isUpdateMode ? 'New Password' : 'Password'}
                </label>
                {!isUpdateMode && (
                  <button 
                    type="button"
                    onClick={() => setIsResetMode(true)}
                    className="text-xs font-bold text-[#ff7e1d] hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-xs font-bold text-red-500 px-1">{error}</p>}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#ff7e1d] hover:bg-[#e66d10] text-white py-4 rounded-xl font-bold shadow-lg shadow-orange-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : (isUpdateMode ? 'Update Password' : isResetMode ? 'Send Reset Link' : 'Login')}
          </button>

          {(isResetMode || isUpdateMode) && (
            <button 
              type="button"
              onClick={() => {
                setIsResetMode(false);
                setIsUpdateMode(false);
              }}
              className="w-full text-sm font-bold text-[#64748b] hover:text-[#0f172a] transition-colors"
            >
              Back to Login
            </button>
          )}
        </form>

        {!isUpdateMode && (
          <div className="text-center pt-4">
            <p className="text-sm text-[#64748b]">
              Don't have an account? {' '}
              <button onClick={onGoToSignup} className="text-[#ff7e1d] font-bold hover:underline">
                Sign up
              </button>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

interface SignupPageProps {
  onSignup: (user: UserProfile) => void;
  onGoToLogin: () => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ onSignup, onGoToLogin }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (authError) {
        if (authError.message.includes('User already registered')) {
          setError('This email is already registered.');
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        if (data.session) {
          onSignup({
            id: data.user.id,
            fullName: fullName,
            email: email,
            createdAt: data.user.created_at
          });
        } else {
          setSuccess('Signup successful! Please check your email for confirmation link.');
          setLoading(false);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-[#0d9488] rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-teal-100">
            <User size={32} />
          </div>
          <h1 className="text-2xl font-bold text-[#0f172a]">Create Account</h1>
          <p className="text-sm text-[#64748b]">Join us to track your currency exchanges</p>
        </div>

        {success && (
          <div className="space-y-6">
            <div className="bg-green-50 text-green-600 p-4 rounded-xl text-sm font-bold text-center border border-green-100">
              {success}
            </div>
            <button 
              onClick={onGoToLogin}
              className="w-full bg-[#0d9488] hover:bg-[#0b7a6f] text-white py-4 rounded-xl font-bold shadow-lg shadow-teal-100 transition-all active:scale-[0.98]"
            >
              Back to Login
            </button>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider px-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type="text" 
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider px-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider px-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider px-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
              </div>
            </div>

            {error && <p className="text-xs font-bold text-red-500 px-1">{error}</p>}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white py-4 rounded-xl font-bold shadow-lg shadow-teal-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <p className="text-sm text-[#64748b]">
            Already have an account? {' '}
            <button onClick={onGoToLogin} className="text-[#0d9488] font-bold hover:underline">
              Login
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

interface SettingsPageProps {
  onBack: () => void;
  transactions: Transaction[];
  currentUser: UserProfile | null;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onBack, transactions, currentUser }) => {
  const [isConnected, setIsConnected] = useState(currentUser?.driveConnected || false);
  const [googleEmail, setGoogleEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupProgress, setBackupProgress] = useState<string | null>(null);
  const [folderName, setFolderName] = useState(currentUser?.backupFolderName || 'CurrencyExchangeBackups');

  useEffect(() => {
    if (currentUser) {
      setIsConnected(currentUser.driveConnected || false);
      setFolderName(currentUser.backupFolderName || 'CurrencyExchangeBackups');
    }
  }, [currentUser]);

  // Debounced folder name update
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (currentUser?.id && folderName !== currentUser.backupFolderName) {
        await supabase.from('profiles').upsert({
          id: currentUser.id,
          backup_folder_name: folderName,
          updated_at: new Date().toISOString()
        });
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [folderName, currentUser?.id]);

  useEffect(() => {
    const checkConnection = async () => {
      // Handle potential errors in URL after redirect (e.g. 403 Access Denied)
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const queryParams = new URLSearchParams(window.location.search);
      const errorMsg = hashParams.get('error_description') || queryParams.get('error_description');
      
      if (errorMsg) {
        window.alert('Google Drive connection failed: ' + errorMsg);
        // Clean up URL
        window.history.replaceState(null, '', window.location.pathname);
      }

      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session check error:', error);
        return;
      }

      if (session?.provider_token) {
        const wasConnected = currentUser?.driveConnected;
        setIsConnected(true);
        setAccessToken(session.provider_token);
        
        // Update Supabase profile
        if (session.user.id) {
          await supabase.from('profiles').upsert({
            id: session.user.id,
            drive_connected: true,
            updated_at: new Date().toISOString()
          });
        }
        
        const googleIdentity = session.user.identities?.find(id => id.provider === 'google');
        if (googleIdentity) {
          setGoogleEmail(session.user.email || null);
        }

        // Show success alert only if this is a fresh connection from redirect
        if (!wasConnected) {
          window.alert('Google Drive Connected Successfully!');
        }
      } else {
        // If no provider token, we aren't fully "Connected" in terms of having an active token
        // But we might want to show "Not Connected" to allow the user to connect
        setIsConnected(false);
        setAccessToken(null);
        setGoogleEmail(null);
      }
    };
    checkConnection();
  }, []);

  const handleConnect = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        scopes: 'https://www.googleapis.com/auth/drive.file',
        redirectTo: window.location.origin,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        }
      }
    });

    if (error) {
      window.alert('Google Drive connection failed: ' + error.message);
    }
  };

  const handleDisconnect = async () => {
    setIsConnected(false);
    setAccessToken(null);
    setGoogleEmail(null);
    
    // Update Supabase profile
    if (currentUser?.id) {
      await supabase.from('profiles').upsert({
        id: currentUser.id,
        drive_connected: false,
        updated_at: new Date().toISOString()
      });
    }
    
    window.alert('Google Drive disconnected');
  };

  const getOrCreateFolder = async (token: string, name: string) => {
    try {
      // Search for folder
      const searchResponse = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (searchResponse.status === 401 || searchResponse.status === 403) {
        throw new Error('AUTH_EXPIRED');
      }

      const searchData = await searchResponse.json();

      if (searchData.files && searchData.files.length > 0) {
        return searchData.files[0].id;
      }

      // Create folder
      const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name,
          mimeType: 'application/vnd.google-apps.folder',
        }),
      });

      if (!createResponse.ok) {
        const errorData = await createResponse.json();
        throw new Error(errorData.error?.message || 'Failed to create folder');
      }

      const createData = await createResponse.json();
      return createData.id;
    } catch (error) {
      if ((error as Error).message === 'AUTH_EXPIRED') {
        throw error;
      }
      throw new Error(`Folder operation failed: ${(error as Error).message}`);
    }
  };

  const generatePDFBlob = (): Blob => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Currency Exchange Backup', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`User: ${currentUser?.fullName || 'N/A'} (${currentUser?.email || 'N/A'})`, 14, 35);

    const tableData = transactions.map(t => [
      t.transactionId,
      new Date(t.date).toLocaleDateString(),
      t.sentBy,
      t.receivedBy,
      t.conversionType,
      t.amount.toString(),
      t.rate.toString(),
      t.total.toString(),
      t.status
    ]);

    autoTable(doc, {
      startY: 45,
      head: [['ID', 'Date', 'Sent By', 'Received By', 'Type', 'Amount', 'Rate', 'Total', 'Status']],
      body: tableData,
      headStyles: { fillColor: [255, 126, 29] },
    });

    return doc.output('blob');
  };

  const uploadToDrive = async (token: string, fileName: string, mimeType: string, content: Blob | string, folderId?: string) => {
    const metadata: any = {
      name: fileName,
      mimeType: mimeType,
    };
    if (folderId) {
      metadata.parents = [folderId];
    }

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', content instanceof Blob ? content : new Blob([content], { type: mimeType }));

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `Upload failed for ${fileName}`);
    }
    return response.json();
  };

  const handleBackup = async () => {
    if (!isConnected) {
      window.alert('Please connect Google Drive first');
      return;
    }

    if (!accessToken) {
      const reconnect = window.confirm('Connection session expired. Would you like to reconnect to Google Drive?');
      if (reconnect) {
        handleConnect();
      }
      return;
    }

    setIsBackingUp(true);
    const dateStr = new Date().toISOString().split('T')[0];

    try {
      setBackupProgress('Preparing folder...');
      const folderId = await getOrCreateFolder(accessToken, folderName);

      // 1. JSON Backup
      setBackupProgress('Uploading JSON backup...');
      const backupData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        user: currentUser,
        transactions: transactions
      };
      await uploadToDrive(accessToken, `backup_${dateStr}.json`, 'application/json', JSON.stringify(backupData, null, 2), folderId);

      // 2. PDF Backup
      setBackupProgress('Uploading PDF backup...');
      const pdfBlob = generatePDFBlob();
      await uploadToDrive(accessToken, `backup_${dateStr}.pdf`, 'application/pdf', pdfBlob, folderId);

      window.alert('Data successfully backed up to Google Drive');
      setBackupProgress(null);
    } catch (error) {
      console.error('Backup error:', error);
      if ((error as Error).message === 'AUTH_EXPIRED') {
        const reconnect = window.confirm('Your Google Drive session has expired. Reconnect now?');
        if (reconnect) handleConnect();
      } else {
        window.alert(`Backup failed: ${(error as Error).message}`);
      }
      setBackupProgress(null);
    } finally {
      setIsBackingUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white rounded-xl transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold text-[#0f172a]">Settings</h1>
        </div>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[#64748b]">
            <Cloud size={20} />
            <h2 className="text-sm font-bold uppercase tracking-wider">Cloud Backup</h2>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#e2e8f0] space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-bold text-[#1e293b]">Google Drive Integration</p>
                <p className="text-sm text-[#64748b]">
                  {isConnected ? 'Your account is connected' : 'Connect to backup your data'}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${isConnected ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`} id="status">
                {isConnected ? 'Connected' : 'Not Connected'}
              </div>
            </div>

            {isConnected && googleEmail && (
              <div className="flex items-center gap-3 p-4 bg-[#f8fafc] rounded-2xl border border-[#e2e8f0]">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <User size={20} className="text-[#64748b]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Connected Account</p>
                  <p className="font-medium text-[#1e293b]">{googleEmail}</p>
                </div>
              </div>
            )}

            <div className="grid gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider px-1">Backup Folder Name</label>
                <input 
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="e.g. MyBackups"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
              </div>

              <button
                id="google-drive-btn"
                onClick={handleConnect}
                className={`w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-sm ${
                  isConnected 
                    ? 'bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100' 
                    : 'bg-white border-2 border-[#e2e8f0] text-[#1e293b] hover:border-[#ff7e1d] hover:text-[#ff7e1d] active:scale-[0.98]'
                }`}
              >
                {isConnected ? (
                  <>
                    <RefreshCw size={24} />
                    Change Google Account
                  </>
                ) : (
                  <>
                    <Database size={24} />
                    Connect with Google Drive
                  </>
                )}
              </button>

              {isConnected && (
                <button
                  onClick={handleDisconnect}
                  className="w-full py-3 rounded-2xl font-bold text-red-500 hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                >
                  <LogOut size={18} />
                  Disconnect Google Drive
                </button>
              )}

              <button
                onClick={handleBackup}
                disabled={!isConnected || isBackingUp}
                className="w-full bg-[#ff7e1d] hover:bg-[#e66d10] text-white py-5 rounded-2xl font-bold shadow-lg shadow-orange-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1"
              >
                <div className="flex items-center gap-2">
                  {isBackingUp ? (
                    <RefreshCw size={24} className="animate-spin" />
                  ) : (
                    <Cloud size={24} />
                  )}
                  <span className="text-lg">Backup Data to Google Drive</span>
                </div>
                {backupProgress && (
                  <span className="text-xs font-medium opacity-90 animate-pulse">{backupProgress}</span>
                )}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

interface InstallPopupProps {
  onInstall: () => void;
  onClose: () => void;
}

const InstallPopup: React.FC<InstallPopupProps> = ({ onInstall, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed bottom-6 left-4 right-4 z-[10000] max-w-md mx-auto"
    >
      <div className="bg-white rounded-3xl p-6 shadow-2xl border border-[#e2e8f0] flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-[#ff7e1d] rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-orange-100">
            <Download size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-[#0f172a]">Install App</h3>
            <p className="text-sm text-[#64748b] leading-relaxed">
              Install our app on your home screen for quick access and a better experience.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-[#f1f5f9] rounded-full transition-colors text-[#94a3b8]"
          >
            <XCircle size={20} />
          </button>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onInstall}
            className="flex-1 bg-[#ff7e1d] hover:bg-[#e66d10] text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-orange-200 transition-all active:scale-[0.98]"
          >
            Install Now
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3.5 bg-[#f1f5f9] text-[#64748b] rounded-2xl font-bold hover:bg-[#e2e8f0] transition-all active:scale-[0.98]"
          >
            Later
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);

  type View = 'dashboard' | 'form' | 'details' | 'login' | 'signup' | 'settings';
  const [view, setView] = useState<View>('login');
  const [loginMessage, setLoginMessage] = useState('');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'All'>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('All');
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);

  // PWA Install Logic
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Update UI notify the user they can install the PWA
      // Only show if not already dismissed in this session
      const isDismissed = sessionStorage.getItem('installPromptDismissed');
      if (!isDismissed) {
        setShowInstallPopup(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    window.addEventListener('appinstalled', () => {
      // Log install to analytics
      console.log('PWA was installed');
      setDeferredPrompt(null);
      setShowInstallPopup(false);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);

    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setShowInstallPopup(false);
  };

  const handleCloseInstallPopup = () => {
    setShowInstallPopup(false);
    sessionStorage.setItem('installPromptDismissed', 'true');
  };

  // Supabase Auth Listener & Initial Session Check
  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser(prev => ({
          ...(prev || {}),
          id: session.user.id,
          fullName: session.user.user_metadata?.full_name || 'User',
          email: session.user.email || '',
          createdAt: session.user.created_at
        } as UserProfile));
        setView('dashboard');
      }
      setIsAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setView('login');
        setLoginMessage('RECOVERY_MODE');
        return;
      }

      if (session?.user) {
        setCurrentUser(prev => ({
          ...(prev || {}),
          id: session.user.id,
          fullName: session.user.user_metadata?.full_name || 'User',
          email: session.user.email || '',
          createdAt: session.user.created_at
        } as UserProfile));
        if (view === 'login' || view === 'signup') {
          setView('dashboard');
        }
      } else {
        setCurrentUser(null);
        if (view !== 'signup') {
          setView('login');
        }
      }
      setIsAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch user profile from Supabase
  useEffect(() => {
    const fetchProfile = async () => {
      if (!currentUser?.id) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        if (data) {
          setCurrentUser(prev => prev ? {
            ...prev,
            driveConnected: data.drive_connected,
            backupFolderName: data.backup_folder_name
          } : null);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };

    fetchProfile();
  }, [currentUser?.id]);

  // Fetch transactions from Supabase
  useEffect(() => {
    const fetchTransactions = async () => {
      if (!currentUser) {
        setTransactions([]);
        return;
      }

      setIsDataLoading(true);
      try {
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;

        if (data) {
          // Map snake_case from DB to camelCase in app
          const mappedTransactions: Transaction[] = data.map(t => ({
            id: t.id,
            transactionId: t.transaction_id,
            sentBy: t.sent_by,
            receivedBy: t.received_by,
            contactNumber: t.contact_number,
            amount: t.amount,
            rate: t.rate,
            total: t.total,
            status: t.status,
            conversionType: t.conversion_type,
            date: t.date
          }));
          setTransactions(mappedTransactions);
        }
      } catch (err) {
        console.error('Error fetching transactions:', err);
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchTransactions();
  }, [currentUser]);

  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
    setView('dashboard');
    setLoginMessage('');
  };

  const handleSignup = (user: UserProfile) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setView('login');
  };

  // 1. Filter by Date Range (Base for Summary)
  const dateFilteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const now = new Date();
      const tDate = new Date(t.date);
      
      if (dateFilter === 'Daily') {
        const oneDayAgo = new Date();
        oneDayAgo.setHours(now.getHours() - 24);
        return tDate >= oneDayAgo;
      } else if (dateFilter === 'Weekly') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);
        return tDate >= sevenDaysAgo;
      } else if (dateFilter === 'Monthly') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        return tDate >= thirtyDaysAgo;
      } else if (dateFilter === 'Yearly') {
        const threeSixtyFiveDaysAgo = new Date();
        threeSixtyFiveDaysAgo.setDate(now.getDate() - 365);
        return tDate >= threeSixtyFiveDaysAgo;
      }
      return true;
    });
  }, [transactions, dateFilter]);

  // 2. Final Filtered List (for the table/list view)
  const filteredTransactions = useMemo(() => {
    return dateFilteredTransactions
      .filter(t => {
        const matchesSearch = 
          t.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.sentBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.receivedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.contactNumber.includes(searchQuery);
        
        const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
        
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [dateFilteredTransactions, searchQuery, statusFilter]);

  // 3. Summary stats (based on date range, ignoring search/status filters)
  const stats = useMemo(() => {
    const active = dateFilteredTransactions.filter(t => t.status !== 'Cancelled');
    
    // Total PKR from all active transactions in this date range
    const totalPKR = active.reduce((sum, t) => {
      return sum + (t.conversionType === 'AED → PKR' ? t.total : t.amount);
    }, 0);

    // AED -> PKR: Total PKR generated from AED
    const aedToPkrTotal = active
      .filter(t => t.conversionType === 'AED → PKR')
      .reduce((sum, t) => sum + t.total, 0);

    // PKR -> AED: Total AED generated from PKR
    const pkrToAedTotal = active
      .filter(t => t.conversionType === 'PKR → AED')
      .reduce((sum, t) => sum + t.total, 0);

    return {
      totalPKR,
      aedToPkrTotal,
      pkrToAedTotal,
      pending: dateFilteredTransactions.filter(t => t.status === 'Pending').length,
      completed: dateFilteredTransactions.filter(t => t.status === 'Completed').length,
      cancelled: dateFilteredTransactions.filter(t => t.status === 'Cancelled').length
    };
  }, [dateFilteredTransactions]);

  const handleSaveTransaction = async (data: Omit<Transaction, 'id' | 'date' | 'total'>) => {
    if (!currentUser) return;

    const total = data.conversionType === 'AED → PKR' 
      ? data.amount * data.rate 
      : data.amount / data.rate;
    
    setIsDataLoading(true);
    try {
      if (editingTransaction) {
        const { error } = await supabase
          .from('transactions')
          .update({
            transaction_id: data.transactionId,
            sent_by: data.sentBy,
            received_by: data.receivedBy,
            contact_number: data.contactNumber,
            amount: data.amount,
            rate: data.rate,
            total: total,
            status: data.status,
            conversion_type: data.conversionType,
          })
          .eq('id', editingTransaction.id);

        if (error) throw error;

        setTransactions(prev => prev.map(t => t.id === editingTransaction.id ? { ...data, id: t.id, date: t.date, total } : t));
      } else {
        const newId = crypto.randomUUID();
        const newDate = new Date().toISOString();
        
        const { error } = await supabase
          .from('transactions')
          .insert({
            id: newId,
            user_id: currentUser.id,
            transaction_id: data.transactionId,
            sent_by: data.sentBy,
            received_by: data.receivedBy,
            contact_number: data.contactNumber,
            amount: data.amount,
            rate: data.rate,
            total: total,
            status: data.status,
            conversion_type: data.conversionType,
            date: newDate
          });

        if (error) throw error;

        const newTransaction: Transaction = {
          ...data,
          id: newId,
          date: newDate,
          total
        };
        setTransactions(prev => [newTransaction, ...prev]);
      }
      setView('dashboard');
      setEditingTransaction(null);
    } catch (err) {
      console.error('Error saving transaction:', err);
      alert('Failed to save transaction. Please try again.');
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactionToDelete(id);
  };

  const confirmDelete = async () => {
    if (transactionToDelete) {
      setIsDataLoading(true);
      try {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', transactionToDelete);

        if (error) throw error;

        setTransactions(prev => prev.filter(t => t.id !== transactionToDelete));
        setTransactionToDelete(null);
      } catch (err) {
        console.error('Error deleting transaction:', err);
        alert('Failed to delete transaction. Please try again.');
      } finally {
        setIsDataLoading(false);
      }
    }
  };

  const handleShareWhatsApp = async (t: Transaction) => {
    const doc = new jsPDF();
    const fromCurrency = t.conversionType.split(' ')[0];
    const toCurrency = t.conversionType.split(' ')[2];
    
    // Header with brand color
    doc.setFillColor(255, 126, 29); // #ff7e1d (Orange)
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.text('TRANSACTION RECEIPT', 105, 25, { align: 'center' });
    
    // Transaction ID & Date
    doc.setTextColor(30, 41, 59); // #1e293b
    doc.setFontSize(12);
    doc.text(`Transaction ID: ${t.transactionId}`, 20, 55);
    doc.text(`Date: ${new Date(t.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, 190, 55, { align: 'right' });
    
    // Divider
    doc.setDrawColor(226, 232, 240); // #e2e8f0
    doc.line(20, 60, 190, 60);

    // Details Table
    autoTable(doc, {
      startY: 70,
      head: [['Description', 'Details']],
      body: [
        ['Transaction ID', t.transactionId],
        ['Sent By', t.sentBy],
        ['Received By', t.receivedBy],
        ['Contact Number', t.contactNumber],
        ['Status', t.status],
        ['Conversion Type', t.conversionType],
        ['Amount', `${fromCurrency} ${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
        ['Exchange Rate', t.rate.toFixed(2)],
        ['Total Amount', `${toCurrency} ${t.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
      ],
      theme: 'grid',
      headStyles: { 
        fillColor: [13, 148, 136], // #0d9488 (Teal)
        textColor: [255, 255, 255], 
        fontStyle: 'bold',
        halign: 'center'
      },
      styles: { 
        fontSize: 11, 
        cellPadding: 6,
        lineColor: [226, 232, 240]
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50, fillColor: [248, 250, 252] },
        1: { halign: 'left' }
      }
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY || 180;
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184); // #94a3b8
    doc.text('This is an official computer-generated receipt.', 105, finalY + 20, { align: 'center' });
    doc.text('Currency Exchange Tracker', 105, finalY + 26, { align: 'center' });

    const pdfBlob = doc.output('blob');
    const fileName = `Receipt_${t.transactionId}.pdf`;
    const file = new File([pdfBlob], fileName, { type: 'application/pdf' });

    // Use Web Share API for manual recipient selection (file only)
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `Receipt ${t.transactionId}`
          // No 'text' or 'url' to ensure only the PDF is shared
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Error sharing PDF:', error);
          doc.save(fileName);
        }
      }
    } else {
      // Fallback for desktop or unsupported browsers
      doc.save(fileName);
      alert('PDF receipt generated and downloaded. You can now share this file manually via WhatsApp.');
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#ff7e1d] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] font-sans overflow-x-hidden relative">
      {isDataLoading && (
        <div className="fixed inset-0 bg-white/60 backdrop-blur-[2px] z-[9999] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-[#ff7e1d] border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-bold text-[#ff7e1d] animate-pulse">Syncing with Supabase...</span>
          </div>
        </div>
      )}
      <AnimatePresence mode="wait">
        {showInstallPopup && (
          <InstallPopup 
            onInstall={handleInstallClick}
            onClose={handleCloseInstallPopup}
          />
        )}
        {view === 'login' && (
          <LoginPage 
            key="login"
            onLogin={handleLogin}
            onGoToSignup={() => {
              setView('signup');
              setLoginMessage('Please signup first');
            }}
            message={loginMessage}
          />
        )}

        {view === 'signup' && (
          <SignupPage 
            key="signup"
            onSignup={handleSignup}
            onGoToLogin={() => setView('login')}
          />
        )}

        {view === 'settings' && currentUser && (
          <SettingsPage 
            onBack={() => setView('dashboard')}
            transactions={transactions}
            currentUser={currentUser}
          />
        )}

        {view === 'dashboard' && currentUser && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl mx-auto p-4 pb-24"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#ff7e1d] rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-100">
                  <User size={20} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[#0f172a]">{currentUser.fullName}</h1>
                  <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Active Session</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setView('settings')}
                  className="p-2.5 bg-[#f1f5f9] text-[#64748b] rounded-xl hover:bg-[#e2e8f0] transition-all active:scale-95"
                  title="Settings"
                >
                  <Settings size={20} />
                </button>
                <button 
                  onClick={handleLogout}
                  className="p-2.5 bg-[#f1f5f9] text-[#64748b] rounded-xl hover:bg-[#e2e8f0] transition-all active:scale-95"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
                <button 
                  onClick={() => setView('form')}
                  className="bg-[#ff7e1d] hover:bg-[#e66d10] text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-orange-200 transition-all active:scale-95"
                >
                  <Plus size={20} />
                  New
                </button>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-4 mb-8">
              <h2 className="text-lg font-semibold px-1">Summary</h2>
              <button 
                onClick={() => setView('details')}
                className="w-full text-left bg-[#f0fdf4] border border-[#dcfce7] rounded-2xl p-4 flex items-center gap-4 hover:bg-[#dcfce7] transition-colors group"
              >
                <div className="w-12 h-12 bg-[#bbf7d0] rounded-xl flex items-center justify-center text-[#166534] group-hover:scale-110 transition-transform">
                  <TrendingDown size={24} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-[#166534] opacity-70 uppercase tracking-wider">Total (PKR)</p>
                  <p className="text-2xl font-bold text-[#166534]">
                    PKR {stats.totalPKR.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs font-semibold text-[#166534] opacity-60 mt-0.5">Click for detailed breakdown</p>
                </div>
              </button>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#fefce8] border border-[#fef08a] rounded-full py-2 px-4 flex items-center justify-center gap-2">
                  <Clock size={14} className="text-[#854d0e]" />
                  <span className="text-xs font-bold text-[#854d0e]">{stats.pending} Pending</span>
                </div>
                <div className="bg-[#f0fdf4] border border-[#dcfce7] rounded-full py-2 px-4 flex items-center justify-center gap-2">
                  <CheckCircle2 size={14} className="text-[#166534]" />
                  <span className="text-xs font-bold text-[#166534]">{stats.completed} Completed</span>
                </div>
                <div className="bg-[#fef2f2] border border-[#fee2e2] rounded-full py-2 px-4 flex items-center justify-center gap-2">
                  <XCircle size={14} className="text-[#991b1b]" />
                  <span className="text-xs font-bold text-[#991b1b]">{stats.cancelled} Cancelled</span>
                </div>
              </div>
            </div>

            {/* Filters & Search */}
            <div className="space-y-4 mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by ID, name, or contact..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-[#e2e8f0] rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] transition-all"
                />
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-widest px-1">Status</p>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {['All', 'Pending', 'Completed', 'Cancelled'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatusFilter(s as any)}
                      className={`px-5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                        statusFilter === s 
                          ? 'bg-[#0d9488] text-white shadow-md shadow-teal-100' 
                          : 'bg-white border border-[#e2e8f0] text-[#64748b]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-widest px-1">Date Range</p>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {['All', 'Daily', 'Weekly', 'Monthly', 'Yearly'].map((d) => (
                    <button
                      key={d}
                      onClick={() => setDateFilter(d as any)}
                      className={`px-5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                        dateFilter === d 
                          ? 'bg-[#0d9488] text-white shadow-md shadow-teal-100' 
                          : 'bg-white border border-[#e2e8f0] text-[#64748b]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Transactions List */}
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <h2 className="text-lg font-semibold">Transactions</h2>
                <span className="text-xs font-bold text-[#64748b]">{filteredTransactions.length} transactions</span>
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="bg-white border border-[#e2e8f0] rounded-3xl p-12 flex flex-col items-center text-center space-y-4">
                  <div className="w-20 h-20 bg-[#f1f5f9] rounded-full flex items-center justify-center text-[#94a3b8]">
                    <Wallet size={40} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#334155]">No Transactions Yet</h3>
                    <p className="text-sm text-[#64748b]">Tap "New" to add your first exchange</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTransactions.map((t) => (
                    <TransactionCard 
                      key={t.id} 
                      transaction={t} 
                      onEdit={() => {
                        setEditingTransaction(t);
                        setView('form');
                      }}
                      onDelete={() => handleDeleteTransaction(t.id)}
                      onShare={() => handleShareWhatsApp(t)}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {view === 'form' && currentUser && (
          <TransactionForm 
            key="form"
            initialData={editingTransaction}
            onSave={handleSaveTransaction}
            onCancel={() => {
              setView('dashboard');
              setEditingTransaction(null);
            }}
          />
        )}

        {view === 'details' && currentUser && (
          <DetailedView 
            key="details"
            onBack={() => setView('dashboard')}
            transactions={transactions}
            onEdit={(t) => {
              setEditingTransaction(t);
              setView('form');
            }}
            onDelete={(t) => setTransactionToDelete(t)}
            onShare={(t) => handleShareWhatsApp(t)}
          />
        )}
      </AnimatePresence>

      <DeleteConfirmationModal 
        isOpen={!!transactionToDelete}
        onClose={() => setTransactionToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function DeleteConfirmationModal({ isOpen, onClose, onConfirm }: DeleteConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500">
            <Trash2 size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#1e293b]">Delete Transaction?</h3>
            <p className="text-sm text-[#64748b]">This action cannot be undone. Are you sure you want to remove this record?</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={onClose}
            className="py-3 bg-[#f1f5f9] text-[#64748b] rounded-xl font-bold active:scale-95 transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="py-3 bg-[#ef4444] text-white rounded-xl font-bold shadow-lg shadow-red-100 active:scale-95 transition-all"
          >
            Delete
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface TransactionFormProps {
  key?: React.Key;
  initialData: Transaction | null;
  onSave: (data: any) => void;
  onCancel: () => void;
}

function TransactionForm({ 
  initialData, 
  onSave, 
  onCancel 
}: TransactionFormProps) {
  const [formData, setFormData] = useState({
    conversionType: initialData?.conversionType || 'AED → PKR' as ConversionType,
    transactionId: initialData?.transactionId || '',
    sentBy: initialData?.sentBy || '',
    receivedBy: initialData?.receivedBy || '',
    contactNumber: initialData?.contactNumber || '',
    amount: initialData?.amount || 0,
    rate: initialData?.rate || 0,
    status: initialData?.status || 'Pending' as TransactionStatus,
  });

  const total = formData.conversionType === 'AED → PKR' 
    ? formData.amount * formData.rate 
    : formData.amount / formData.rate;
  const fromCurrency = formData.conversionType.split(' ')[0];
  const toCurrency = formData.conversionType.split(' ')[2];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-2xl mx-auto min-h-screen bg-white"
    >
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 px-4 py-4 flex items-center border-b border-[#f1f5f9]">
        <button onClick={onCancel} className="p-2 hover:bg-[#f1f5f9] rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold mr-10">
          {initialData ? 'Edit Transaction' : 'New Transaction'}
        </h1>
      </div>

      <div className="p-6 space-y-6 pb-32">
        {/* Conversion Type */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Conversion Type *</label>
          <div className="relative">
            <select 
              value={formData.conversionType}
              onChange={(e) => setFormData({ ...formData, conversionType: e.target.value as any })}
              className="w-full appearance-none bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
            >
              <option value="AED → PKR">AED → PKR</option>
              <option value="PKR → AED">PKR → AED</option>
            </select>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <TrendingDown size={20} />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94a3b8] pointer-events-none">
              <ChevronDown size={20} />
            </div>
          </div>
        </div>

        {/* Transaction ID */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Transaction ID *</label>
          <div className="relative">
            <input 
              type="text"
              placeholder="e.g., TXN-001"
              value={formData.transactionId}
              onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
              className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <span className="font-bold text-lg">#</span>
            </div>
          </div>
        </div>

        {/* Sent By */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Sent By *</label>
          <div className="relative">
            <input 
              type="text"
              placeholder="Sender name"
              value={formData.sentBy}
              onChange={(e) => setFormData({ ...formData, sentBy: e.target.value })}
              className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <Plus size={20} className="rotate-45" />
            </div>
          </div>
        </div>

        {/* Received By */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Received By *</label>
          <div className="relative">
            <input 
              type="text"
              placeholder="Receiver name"
              value={formData.receivedBy}
              onChange={(e) => setFormData({ ...formData, receivedBy: e.target.value })}
              className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <Plus size={20} className="rotate-45" />
            </div>
          </div>
        </div>

        {/* Contact Number */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Contact Number *</label>
          <div className="relative">
            <input 
              type="tel"
              placeholder="Phone number"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
              className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
              <Phone size={20} />
            </div>
          </div>
        </div>

        {/* Amount & Rate */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Amount ({fromCurrency}) *</label>
            <div className="relative">
              <input 
                type="number"
                placeholder="0.00"
                value={formData.amount || ''}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
                <span className="font-bold">$</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Rate *</label>
            <div className="relative">
              <input 
                type="number"
                placeholder="0.00"
                value={formData.rate || ''}
                onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">
                <Wallet size={18} />
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Status *</label>
          <div className="relative">
            <select 
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full appearance-none bg-[#f8fafc] border border-[#e2e8f0] rounded-xl py-3.5 px-12 focus:outline-none focus:ring-2 focus:ring-[#ff7e1d]/20 focus:border-[#ff7e1d] font-medium"
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <div className={`w-3 h-3 rounded-full ${
                formData.status === 'Pending' ? 'bg-yellow-500' : 
                formData.status === 'Completed' ? 'bg-green-500' : 'bg-red-500'
              }`} />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94a3b8] pointer-events-none">
              <ChevronDown size={20} />
            </div>
          </div>
        </div>

        {/* Total Display */}
        <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl p-4 flex justify-between items-center">
          <span className="text-sm font-bold text-[#64748b]">Total ({toCurrency})</span>
          <span className="text-xl font-bold text-[#0d9488]">{total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#f1f5f9] p-4 max-w-2xl mx-auto">
        <button 
          onClick={() => onSave(formData)}
          className="w-full bg-[#ff7e1d] hover:bg-[#e66d10] text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-200 transition-all active:scale-[0.98]"
        >
          Save Transaction
        </button>
        <button 
          onClick={onCancel}
          className="w-full mt-2 py-3 text-sm font-bold text-[#64748b] hover:text-[#334155] transition-colors"
        >
          Cancel
        </button>
      </div>
    </motion.div>
  );
}
