import React, { useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import { useAnalytics } from '../hooks/useAnalytics';
import { useAnalyticsFilters } from '../hooks/useAnalyticsFilters';
import { AnalyticsFilters } from '../components/analytics/AnalyticsFilters';
import { OverviewCards } from '../components/analytics/OverviewCards';
import { ResponseMetrics } from '../components/analytics/ResponseMetrics';
import { ResponseTrendChart } from '../components/analytics/ResponseTrendChart';
import { ResourceMetrics } from '../components/analytics/ResourceMetrics';
import { ResourceUtilizationChart } from '../components/analytics/ResourceUtilizationChart';
import { AllocationMetrics } from '../components/analytics/AllocationMetrics';
import { ReallocationMetrics } from '../components/analytics/ReallocationMetrics';
import { IncidentAnalytics } from '../components/analytics/IncidentAnalytics';
import { BaselineComparison } from '../components/analytics/BaselineComparison';
import { ImpactSummary } from '../components/analytics/ImpactSummary';
import { SimulationAnalytics } from '../components/analytics/SimulationAnalytics';
import { exportAnalyticsCSV } from '../services/analyticsExport';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';

type Tab =
  | 'overview'
  | 'response'
  | 'resources'
  | 'allocation'
  | 'reallocation'
  | 'incidents'
  | 'baseline'
  | 'simulation';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'response', label: 'Response' },
  { id: 'resources', label: 'Resources' },
  { id: 'allocation', label: 'Allocation' },
  { id: 'reallocation', label: 'Reallocation' },
  { id: 'incidents', label: 'Incidents' },
  { id: 'baseline', label: 'Baseline vs ResQAI' },
  { id: 'simulation', label: 'Simulation' },
];

export const AnalyticsDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const { filter, setDateRange } = useAnalyticsFilters();
  const {
    overview,
    response,
    resources,
    allocation,
    reallocation,
    incidents,
    baselineComparison,
    simulationAnalytics,
    loading,
    error,
    refresh,
  } = useAnalytics(filter);

  const handleExport = () => {
    exportAnalyticsCSV({
      filter,
      overview,
      response,
      resources,
      allocation,
      reallocation,
      incidents,
      baseline: baselineComparison,
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <KineticPageHeader
        title="Analytics & Impact"
        subtitle="Empirical metrics derived directly from operational database records."
        marqueeText="ANALYTICS DASHBOARD"
        icon={<BarChart3 className="w-5 h-5" />}
        actions={
          <button
            onClick={handleExport}
            disabled={loading}
            className="editorial-btn-primary px-5 py-2.5 inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        }
      />

      <AnalyticsFilters
        filter={filter}
        onSetDateRange={setDateRange}
        onRefresh={refresh}
        loading={loading}
      />

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs font-mono">
          {error}
        </div>
      )}

      <OverviewCards metrics={overview} loading={loading} />
      <ImpactSummary overview={overview} comparison={baselineComparison} loading={loading} />

      {/* Tab Navigation */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider whitespace-nowrap transition border ${
              activeTab === tab.id
                ? 'bg-white text-black border-white font-semibold'
                : 'bg-[#141418] text-zinc-400 border-white/[0.08] hover:text-white hover:border-white/[0.18]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// OVERVIEW METRICS</div>
            <ResponseTrendChart metrics={response} loading={loading} />
          </div>
        )}

        {activeTab === 'response' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// RESPONSE TIME PERFORMANCE</div>
            <ResponseMetrics metrics={response} loading={loading} />
            <ResponseTrendChart metrics={response} loading={loading} />
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// RESOURCE FLEET UTILIZATION</div>
            <ResourceMetrics metrics={resources} loading={loading} />
            <ResourceUtilizationChart metrics={resources} loading={loading} />
          </div>
        )}

        {activeTab === 'allocation' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// ALLOCATION SUITABILITY QUALITY</div>
            <AllocationMetrics metrics={allocation} loading={loading} />
          </div>
        )}

        {activeTab === 'reallocation' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// DYNAMIC REALLOCATION EFFICIENCY</div>
            <ReallocationMetrics metrics={reallocation} loading={loading} />
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// INCIDENT CATEGORY ANALYTICS</div>
            <IncidentAnalytics metrics={incidents} loading={loading} />
          </div>
        )}

        {activeTab === 'baseline' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// BASELINE STRATEGY VS RESQAI OPTIMIZATION</div>
            <BaselineComparison comparison={baselineComparison} loading={loading} />
          </div>
        )}

        {activeTab === 'simulation' && (
          <div className="space-y-4">
            <div className="editorial-eyebrow">// SIMULATION SCENARIO ANALYTICS</div>
            <SimulationAnalytics analytics={simulationAnalytics} loading={loading} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage;
