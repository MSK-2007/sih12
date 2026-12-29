import React, { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationItem } from '../components/notifications/NotificationItem';
import { EmptyState } from '../components/ui/States';
import { NotificationSeverity } from '../types/notifications';
import { Bell, Search, CheckCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';

export const AlertsHistoryPage: React.FC = () => {
  const { notifications, unreadCount, filters, setFilters, refresh, markAsRead, markAllAsRead, acknowledge, dismiss } =
    useNotifications();

  const [search, setSearch] = useState('');

  const handleSeverityFilter = (severity: NotificationSeverity | 'ALL') => {
    setFilters({ ...filters, severity });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <KineticPageHeader
        title="System Alerts"
        subtitle="Audit log of all emergency response operational alerts and system notifications."
        marqueeText="ALERTS & AUDIT TRAIL"
        icon={<Bell className="w-5 h-5" />}
        actions={
          <div className="flex items-center gap-2.5 font-mono text-xs">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="editorial-btn-primary px-4 py-2 inline-flex items-center gap-1.5"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark All Read
              </button>
            )}
            <button
              onClick={refresh}
              className="w-9 h-9 bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] rounded-full text-zinc-300 hover:text-white flex items-center justify-center transition"
              title="Refresh notifications"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {unreadCount > 0 && (
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-red-500/15 border border-red-500/30 text-red-400">
                {unreadCount} UNREAD
              </span>
            )}
          </div>
        }
      />

      {/* Filter & Search Bar */}
      <div className="editorial-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setFilters({ ...filters, searchQuery: e.target.value });
            }}
            placeholder="Filter alerts by incident ID, resource code, title..."
            className="w-full editorial-input pl-10 pr-4 py-2 text-xs font-mono"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono uppercase">
          <button
            onClick={() => handleSeverityFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-full transition ${
              !filters.severity || filters.severity === 'ALL'
                ? 'bg-white text-black font-semibold'
                : 'bg-[#09090b] text-zinc-400 border border-white/[0.08] hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => handleSeverityFilter('CRITICAL')}
            className={`px-3.5 py-1.5 rounded-full transition flex items-center gap-1.5 ${
              filters.severity === 'CRITICAL'
                ? 'bg-red-600 text-white font-semibold'
                : 'bg-[#09090b] text-zinc-400 border border-white/[0.08] hover:text-red-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Critical
          </button>
          <button
            onClick={() => handleSeverityFilter('WARNING')}
            className={`px-3.5 py-1.5 rounded-full transition ${
              filters.severity === 'WARNING'
                ? 'bg-amber-500 text-black font-semibold'
                : 'bg-[#09090b] text-zinc-400 border border-white/[0.08] hover:text-amber-300'
            }`}
          >
            Warning
          </button>
          <button
            onClick={() => handleSeverityFilter('INFO')}
            className={`px-3.5 py-1.5 rounded-full transition ${
              filters.severity === 'INFO'
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-[#09090b] text-zinc-400 border border-white/[0.08] hover:text-blue-400'
            }`}
          >
            Info
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <EmptyState
            title="No Operational Alerts Found"
            description="Alerts populate automatically as emergency events and reallocations occur."
            icon={<Bell className="w-5 h-5" />}
          />
        ) : (
          notifications.map((notif) => (
            <NotificationItem
              key={notif.id}
              notification={notif}
              onMarkAsRead={markAsRead}
              onAcknowledge={acknowledge}
              onDismiss={dismiss}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default AlertsHistoryPage;
