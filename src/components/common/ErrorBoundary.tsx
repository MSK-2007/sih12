import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw, Home, LogIn } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Global ErrorBoundary to prevent unhandled React exceptions
 * from unmounting the component tree into a blank screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught application exception:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleGoLogin = () => {
    window.location.href = '/login';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col justify-center items-center p-6 font-body selection:bg-white selection:text-black">
          <div className="max-w-lg w-full bg-[#141418] border border-red-500/30 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 flex items-center justify-center shrink-0">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-red-400">
                  // SYSTEM EXCEPTION INTERCEPTED
                </p>
                <h1 className="font-display text-xl font-extrabold uppercase tracking-tight text-white">
                  {this.props.fallbackTitle || 'Operational System Fault'}
                </h1>
              </div>
            </div>

            <div className="my-4 p-3.5 bg-[#09090b] border border-white/[0.08] rounded-xl text-red-300 text-xs font-mono break-all max-h-36 overflow-y-auto">
              {this.state.error?.message || 'Unknown runtime error occurred.'}
            </div>

            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              The application runtime encountered an unexpected fault. Your session remains intact. Reload the workspace or return to a safe route.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="editorial-btn-primary px-4 py-2.5 flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reload
              </button>
              <button
                type="button"
                onClick={this.handleGoLogin}
                className="editorial-btn-secondary px-4 py-2.5 flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" /> Login
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="editorial-btn-secondary px-4 py-2.5 flex items-center justify-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5" /> Overview
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
