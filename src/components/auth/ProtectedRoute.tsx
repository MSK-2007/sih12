import React, { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ShieldAlert, Lock, AlertTriangle, RefreshCw, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole, hasAnyRole } from '../../security/rbac';
import { logSecurityAuditEvent } from '../../services/auditLogs';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: readonly UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = ['ADMIN', 'DISPATCHER', 'FIELD_RESPONDER'],
}) => {
  const { user, session, profile, loading, sessionExpired, profileError, authError } = useAuth();
  const location = useLocation();

  const isAuthenticated = Boolean(user && session && profile);
  const isAuthorized = isAuthenticated && hasAnyRole(profile?.role, allowedRoles);

  useEffect(() => {
    if (!loading && isAuthenticated && !isAuthorized && profile) {
      void logSecurityAuditEvent({
        action: 'ACCESS_DENIED',
        entityType: 'route',
        entityId: location.pathname,
        newValue: {
          role: profile.role,
          requiredRoles: allowedRoles,
        },
        userId: profile.id,
      });
    }
  }, [loading, isAuthenticated, isAuthorized, profile, location.pathname, allowedRoles]);

  // State 1: Verification in progress
  if (loading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-9 h-9 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto" />
        <div className="space-y-1">
          <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-200">
            Verifying Session Credentials...
          </h3>
          <p className="text-xs text-zinc-500 font-body">
            Authenticating operator session with Supabase backend
          </p>
        </div>
      </div>
    );
  }

  // State 2: Profile synchronization failure for an authenticated Auth user
  if (user && session && !profile && profileError) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#141418] border border-red-500/30 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 text-red-400 flex items-center justify-center border border-red-500/25">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-red-400">
            // PROFILE SYNC ERROR
          </p>
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            Profile Synchronization Failure
          </h2>
          <p className="text-xs text-zinc-400 font-body leading-relaxed">
            {profileError || 'Unable to retrieve operator profile permissions from backend.'}
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="editorial-btn-primary px-5 py-2.5 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Sync
            </button>
            <Link
              to="/login"
              className="editorial-btn-secondary px-5 py-2.5 inline-flex items-center gap-1.5"
            >
              Re-authenticate
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 3: Unauthenticated / Session Expired
  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#141418] border border-white/[0.1] rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/25">
            <Lock className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              // PROTECTED WORKSPACE
            </p>
            <h2 className="font-display text-xl font-extrabold uppercase text-white tracking-tight">
              Command Authentication Required
            </h2>
            <p className="text-xs text-zinc-400 font-body">
              Sign in with an authorized operator account to access{' '}
              <span className="text-zinc-200 font-mono">{location.pathname}</span>.
            </p>
          </div>

          {(sessionExpired || authError) && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-amber-400 text-xs font-mono flex items-center gap-2 text-left">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError || 'Your operational session has expired. Please authenticate again.'}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/login"
              state={{ from: location.pathname, expired: sessionExpired }}
              className="editorial-btn-primary px-6 py-2.5 inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" /> Enter Command Login
            </Link>
            <Link
              to="/"
              className="editorial-btn-secondary px-5 py-2.5 inline-flex items-center justify-center gap-2"
            >
              Public Overview
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 4: Role-Based Access Restriction
  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#141418] border border-red-500/30 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 text-red-400 flex items-center justify-center border border-red-500/25">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-red-400">
            // RBAC POLICY ENFORCEMENT
          </p>
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            Access Restricted
          </h2>
          <p className="text-xs text-zinc-400 font-body">
            Role <span className="text-amber-400 font-mono font-semibold">{profile?.role}</span> does not have permission to access{' '}
            <span className="text-white font-mono">{location.pathname}</span>.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to={profile?.role === 'FIELD_RESPONDER' ? '/driver' : '/control-center'}
              className="editorial-btn-primary px-5 py-2.5 inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Return to Permitted Workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 5: Authenticated and Authorized
  return children;
};
