import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Shield, Lock, Mail, User, CheckCircle, ArrowRight, KeyRound,
  AlertTriangle, ArrowLeft
} from 'lucide-react';
import { useAuth, UserRole } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../services/supabase';

type AuthViewMode = 'signin' | 'signup' | 'forgot' | 'reset';

export const LoginPage: React.FC = () => {
  const { signIn, signUp, isSupabaseConnected, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as { from?: string; expired?: boolean } | null) || null;

  const [mode, setMode] = useState<AuthViewMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('FIELD_RESPONDER');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    routeState?.expired || sessionExpired ? 'Your session has expired. Please authenticate again.' : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (location.hash && location.hash.includes('type=recovery')) {
      setMode('reset');
      setSuccessMessage('Recovery token verified. Enter your new password below.');
    }
  }, [location.hash]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (mode === 'signup') {
        const { error } = await signUp(email, password, fullName, 'FIELD_RESPONDER');
        if (error) {
          setErrorMessage(error.message);
        } else {
          setSuccessMessage('Account created with FIELD_RESPONDER access. Confirm your email before signing in.');
          setMode('signin');
        }
      } else if (mode === 'forgot') {
        if (!isSupabaseConfigured) {
          setErrorMessage('Supabase Auth is not configured in this environment.');
        } else {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/login`,
          });
          if (error) {
            setErrorMessage(error.message);
          } else {
            setSuccessMessage('Password reset instructions sent if the account exists.');
          }
        }
      } else if (mode === 'reset') {
        if (password.length < 6) {
          setErrorMessage('Password must be at least 6 characters.');
        } else if (password !== confirmPassword) {
          setErrorMessage('Passwords do not match.');
        } else if (!isSupabaseConfigured) {
          setErrorMessage('Supabase Auth is not configured in this environment.');
        } else {
          const { error } = await supabase.auth.updateUser({ password });
          if (error) {
            setErrorMessage(error.message);
          } else {
            setSuccessMessage('Password updated successfully. You may now sign in.');
            setMode('signin');
            setPassword('');
            setConfirmPassword('');
          }
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          setErrorMessage(error.message);
        } else {
          setSuccessMessage('Authenticated. Redirecting to command workspace...');
          const redirectTarget = routeState?.from && routeState.from !== '/login' ? routeState.from : '/control-center';
          setTimeout(() => navigate(redirectTarget), 350);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication process failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccountSelect = (selectedRole: UserRole, presetEmail: string) => {
    setMode('signin');
    setEmail(presetEmail);
    setPassword('');
    setRole(selectedRole);
    setErrorMessage(null);
    setSuccessMessage(`Selected ${presetEmail}. Enter account password to authenticate.`);
  };

  const titleByMode: Record<AuthViewMode, string> = {
    signin: 'Portal Login',
    signup: 'Create Operator Account',
    forgot: 'Recover Access',
    reset: 'Set New Password',
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col justify-between p-4 sm:p-8 font-body">
      {/* Top Bar */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
        </Link>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#141418] border border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300">
          <span className={`w-1.5 h-1.5 rounded-full ${isSupabaseConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span>{isSupabaseConnected ? 'Supabase Auth Ready' : 'Offline Mode'}</span>
        </div>
      </div>

      {/* Main Auth Card */}
      <div className="max-w-md w-full mx-auto my-10 animate-fade-in">
        <div className="mb-6 text-center space-y-2">
          <p className="editorial-eyebrow">// COMMAND AUTHENTICATION GATEWAY</p>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white">
            {titleByMode[mode]}
          </h1>
        </div>

        <div className="relative bg-[#141418] border border-white/[0.1] p-6 sm:p-8 rounded-2xl shadow-2xl">
          <div className="flex items-center gap-3 mb-6 pb-5 border-b border-white/[0.08]">
            <div className="w-10 h-10 rounded-xl bg-[#09090b] border border-white/[0.1] text-blue-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-base font-bold uppercase tracking-tight text-white">
                RESQAI <span className="text-blue-400">ACCESS</span>
              </p>
              <p className="font-mono text-[11px] text-zinc-500 uppercase tracking-wider">
                Role-Based Access Control
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/25 rounded-xl text-red-400 text-xs font-mono flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-400 text-xs font-mono flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Officer Name"
                    className="w-full editorial-input pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {mode !== 'reset' && (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Command Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="operator@resqai.gov.in"
                    className="w-full editorial-input pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    {mode === 'reset' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMessage(null);
                        setSuccessMessage(null);
                      }}
                      className="font-mono text-[10px] uppercase tracking-wider text-blue-400 hover:text-blue-300"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-zinc-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full editorial-input pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {mode === 'reset' && (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-zinc-500" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full editorial-input pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Operational Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full editorial-input px-3.5 py-2.5 text-sm"
                >
                  <option value="FIELD_RESPONDER">FIELD_RESPONDER (Standard Onboarding)</option>
                </select>
                <p className="text-[11px] text-zinc-500 mt-1.5 font-mono">
                  DISPATCHER and ADMIN privileges are assigned by an existing ADMIN.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full editorial-btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading
                ? 'Processing...'
                : mode === 'signup'
                ? 'Create Account'
                : mode === 'forgot'
                ? 'Send Recovery Email'
                : mode === 'reset'
                ? 'Update Password'
                : 'Authenticate & Enter'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/[0.08] flex justify-between items-center text-xs text-zinc-400 font-mono">
            <span>
              {mode === 'signin'
                ? 'Need an account?'
                : 'Already registered?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className="text-blue-400 hover:text-blue-300 font-semibold uppercase tracking-wider"
            >
              {mode === 'signin' ? 'Register Here' : 'Back to Sign In'}
            </button>
          </div>
        </div>

        {/* Role Directory */}
        <div className="mt-5 bg-[#111114] border border-white/[0.08] p-4 rounded-2xl font-mono">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            <KeyRound className="w-3.5 h-3.5 text-blue-400" /> Role Directory (Password Required)
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleAccountSelect('ADMIN', 'admin@resqai.gov.in')}
              className="px-2.5 py-2 bg-[#141418] hover:bg-[#1c1c22] border border-white/[0.08] hover:border-white/[0.16] rounded-xl text-[11px] text-zinc-300 flex flex-col text-left transition"
            >
              <span className="font-semibold text-red-400">ADMIN</span>
              <span className="text-[9px] text-zinc-500">Governance</span>
            </button>
            <button
              type="button"
              onClick={() => handleAccountSelect('DISPATCHER', 'dispatcher@resqai.gov.in')}
              className="px-2.5 py-2 bg-[#141418] hover:bg-[#1c1c22] border border-white/[0.08] hover:border-white/[0.16] rounded-xl text-[11px] text-zinc-300 flex flex-col text-left transition"
            >
              <span className="font-semibold text-blue-400">DISPATCHER</span>
              <span className="text-[9px] text-zinc-500">Dispatch Hub</span>
            </button>
            <button
              type="button"
              onClick={() => handleAccountSelect('FIELD_RESPONDER', 'responder@resqai.gov.in')}
              className="px-2.5 py-2 bg-[#141418] hover:bg-[#1c1c22] border border-white/[0.08] hover:border-white/[0.16] rounded-xl text-[11px] text-zinc-300 flex flex-col text-left transition"
            >
              <span className="font-semibold text-emerald-400">RESPONDER</span>
              <span className="text-[9px] text-zinc-500">Field HUD</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-7xl w-full mx-auto text-center font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-600">
        RESQAI // SECURED BY SUPABASE AUTH &amp; ROW LEVEL SECURITY
      </div>
    </div>
  );
};

export default LoginPage;
