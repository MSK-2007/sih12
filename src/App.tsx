import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  Shield, MapPin, Truck, BarChart3, Play, Radio, RefreshCw, LayoutDashboard,
  Bell, Zap, LogIn, LogOut, UserCheck, Activity, Bot, Navigation, Menu, X
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { canAccessRoute } from './security/rbac';
import { OperationalLocationProvider } from './context/OperationalLocationContext';
import { ReallocationMonitor } from './components/reallocation/ReallocationMonitor';
import { ReallocationHistoryPage } from './pages/ReallocationHistoryPage';
import ControlCenterPage from './pages/ControlCenterPage';
import { AlertsHistoryPage } from './pages/AlertsHistoryPage';
import SimulationDashboardPage from './pages/SimulationDashboardPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';
import SystemHealthPage from './pages/SystemHealthPage';
import { NotificationToast } from './components/notifications/NotificationToast';
import { useNotifications } from './hooks/useNotifications';
import { useNotificationRealtime } from './hooks/useNotificationRealtime';
import { IncidentsPage } from './pages/Incidents';
import { CreateIncidentPage } from './pages/CreateIncident';
import { IncidentDetailsPage } from './pages/IncidentDetailsPage';
import ResourcesPage from './pages/Resources';
import CreateResourcePage from './pages/CreateResource';
import ResourceDetailsPage from './pages/ResourceDetailsPage';
import EditResourcePage from './pages/EditResourcePage';
import MapPage from './pages/MapPage';
import { DemoBanner } from './components/common/DemoBanner';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LiveStatusBadge } from './components/common/LiveStatusBadge';
import { LocationSelector } from './components/common/LocationSelector';
import { AiAssistantPanel } from './components/common/AiAssistantPanel';
import { useLiveStatus } from './hooks/useLiveStatus';
import KineticLandingPage from './pages/KineticLandingPage';
import DriverPanelPage from './pages/DriverPanelPage';
import { LoginPage } from './pages/LoginPage';

const NAV_ITEMS = [
  { to: '/kinetic', label: 'Overview', icon: Zap, exact: true },
  { to: '/control-center', label: 'Control Center', icon: LayoutDashboard, exact: true },
  { to: '/driver', label: 'Responder', icon: Navigation, exact: false },
  { to: '/incidents', label: 'Incidents', icon: Radio, exact: false },
  { to: '/resources', label: 'Fleet', icon: Truck, exact: false },
  { to: '/map', label: 'GIS Map', icon: MapPin, exact: false },
  { to: '/alerts', label: 'Alerts', icon: Bell, exact: false },
  { to: '/reallocation', label: 'Realloc', icon: RefreshCw, exact: false },
  { to: '/simulation', label: 'Sim', icon: Play, exact: false },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, exact: false },
  { to: '/system-health', label: 'Health', icon: Activity, exact: false },
];

function NavBar({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const { profile } = useAuth();
  const visibleItems = NAV_ITEMS.filter(
    (item) => item.to === '/kinetic' || (profile && canAccessRoute(profile.role, item.to))
  );

  return (
    <nav className="flex flex-wrap lg:flex-nowrap items-center gap-1 overflow-x-auto max-w-full">
      {visibleItems.map(({ to, label, icon: Icon, exact }) => {
        const isActive = exact ? location.pathname === to : location.pathname.startsWith(to) && to !== '/';
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={`px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.08em] transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              isActive
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-black' : 'text-zinc-400'}`} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function UserHeaderControls() {
  const { user, profile, signOut } = useAuth();

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-[#141418] border border-white/[0.08] rounded-full font-mono text-[11px]">
        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span className="font-semibold text-zinc-200 uppercase tracking-wider">
          {profile ? profile.role : 'GUEST'}
        </span>
      </div>

      {user ? (
        <button
          onClick={() => signOut()}
          title="Sign Out"
          className="p-2 rounded-full bg-[#141418] hover:bg-red-500/15 text-zinc-400 hover:text-red-400 border border-white/[0.08] hover:border-red-500/30 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      ) : (
        <Link
          to="/login"
          title="Login"
          className="editorial-btn-primary px-4 py-1.5 inline-flex items-center gap-1.5"
        >
          <LogIn className="w-3.5 h-3.5" /> Login
        </Link>
      )}
    </div>
  );
}

function AppContent() {
  const [activeToast, setActiveToast] = useState<any>(null);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, session, profile, hasPermission } = useAuth();
  const isAuthenticated = Boolean(user && session && profile);
  const canUseAiAssistant = isAuthenticated && hasPermission('AI_ASSISTANT_USE');
  const { refresh } = useNotifications(undefined, isAuthenticated);
  const location = useLocation();
  const navigate = useNavigate();
  const { health, getProviderByKey } = useLiveStatus(isAuthenticated);

  const handleNewNotification = (notif: any) => {
    if (!isAuthenticated) return;
    setActiveToast(notif);
    refresh();
  };

  useNotificationRealtime(handleNewNotification, isAuthenticated);
  const geminiProvider = getProviderByKey('gemini');

  const isLanding = location.pathname === '/' || location.pathname === '/kinetic' || location.pathname === '/login';

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col font-body selection:bg-white selection:text-black">
      <DemoBanner />

      {!isLanding && (
        <header className="sticky top-0 z-50 bg-[#09090b]/85 backdrop-blur-md border-b border-white/[0.08] px-4 md:px-6">
          <div className="h-16 flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-8 h-8 rounded-lg bg-[#141418] border border-white/[0.12] text-white flex items-center justify-center group-hover:border-blue-500/50 transition">
                <Shield className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold text-white tracking-tight uppercase">
                  RESQ<span className="text-blue-400">AI</span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
            </Link>

            <div className="hidden xl:flex flex-1 justify-center min-w-0">
              <NavBar />
            </div>

            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              <LiveStatusBadge
                overallStatus={health.overallStatus}
                geminiOnline={geminiProvider?.status === 'ONLINE'}
                onClick={() => navigate('/system-health')}
              />
              <LocationSelector />
              {canUseAiAssistant && (
                <button
                  onClick={() => setIsAiAssistantOpen(!isAiAssistantOpen)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono text-[11px] uppercase tracking-wider transition ${
                    isAiAssistantOpen
                      ? 'bg-blue-500/15 border-blue-500/40 text-blue-400'
                      : 'bg-[#141418] border-white/[0.08] text-zinc-300 hover:text-white hover:border-white/[0.2]'
                  }`}
                  title="AI Assistant"
                >
                  <Bot className="w-3.5 h-3.5 text-blue-400" />
                  <span>AI</span>
                </button>
              )}
              <UserHeaderControls />
            </div>

            <div className="flex lg:hidden items-center gap-2">
              <Link
                to="/driver"
                className="editorial-btn-primary px-3 py-1.5 inline-flex items-center gap-1.5 text-[10px]"
              >
                <Navigation className="w-3 h-3" /> Responder
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation"
                className="p-2 rounded-full bg-[#141418] border border-white/[0.08] text-zinc-300 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden py-4 border-t border-white/[0.08] space-y-4 animate-fade-in">
              <NavBar onNavigate={() => setMobileMenuOpen(false)} />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <LiveStatusBadge
                    overallStatus={health.overallStatus}
                    geminiOnline={geminiProvider?.status === 'ONLINE'}
                    onClick={() => {
                      navigate('/system-health');
                      setMobileMenuOpen(false);
                    }}
                  />
                  <LocationSelector />
                </div>
                <UserHeaderControls />
              </div>
            </div>
          )}
        </header>
      )}

      <main className="flex-1">
        <ReallocationMonitor>
          <Routes>
            <Route path="/" element={<KineticLandingPage />} />
            <Route path="/kinetic" element={<KineticLandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><Navigate to="/control-center" replace /></ProtectedRoute>} />
            <Route path="/control-center" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><ControlCenterPage /></ProtectedRoute>} />
            <Route path="/incidents" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER', 'FIELD_RESPONDER']}><IncidentsPage /></ProtectedRoute>} />
            <Route path="/incidents/create" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><CreateIncidentPage /></ProtectedRoute>} />
            <Route path="/incidents/:id" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER', 'FIELD_RESPONDER']}><IncidentDetailsPage /></ProtectedRoute>} />
            <Route path="/resources" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><ResourcesPage /></ProtectedRoute>} />
            <Route path="/resources/create" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><CreateResourcePage /></ProtectedRoute>} />
            <Route path="/resources/:id" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><ResourceDetailsPage /></ProtectedRoute>} />
            <Route path="/resources/:id/edit" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><EditResourcePage /></ProtectedRoute>} />
            <Route path="/map" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER', 'FIELD_RESPONDER']}><MapPage /></ProtectedRoute>} />
            <Route path="/driver" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER', 'FIELD_RESPONDER']}><DriverPanelPage /></ProtectedRoute>} />
            <Route path="/alerts" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER', 'FIELD_RESPONDER']}><AlertsHistoryPage /></ProtectedRoute>} />
            <Route path="/reallocation" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><ReallocationHistoryPage /></ProtectedRoute>} />
            <Route path="/simulation" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><SimulationDashboardPage /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><AnalyticsDashboardPage /></ProtectedRoute>} />
            <Route path="/system-health" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><SystemHealthPage /></ProtectedRoute>} />
            <Route path="*" element={<ProtectedRoute allowedRoles={['ADMIN', 'DISPATCHER']}><ControlCenterPage /></ProtectedRoute>} />
          </Routes>
        </ReallocationMonitor>
      </main>

      {isAuthenticated && <NotificationToast notification={activeToast} onDismiss={() => setActiveToast(null)} />}
      {canUseAiAssistant && <AiAssistantPanel isOpen={isAiAssistantOpen} onClose={() => setIsAiAssistantOpen(false)} />}
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <OperationalLocationProvider>
            <AppContent />
          </OperationalLocationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
