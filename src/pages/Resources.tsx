import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useResources } from '../hooks/useResources';
import { ResourceStats } from '../components/resources/ResourceStats';
import { ResourceFilters } from '../components/resources/ResourceFilters';
import { ResourceTable } from '../components/resources/ResourceTable';
import { ResourceCard } from '../components/resources/ResourceCard';
import { SkeletonCard, EmptyState, ErrorState } from '../components/ui/States';
import { Plus, LayoutGrid, LayoutList, RefreshCw, Truck } from 'lucide-react';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';

export default function Resources() {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const { resources, filters, loading, error, refetch, updateFilters } = useResources();

  const handleResetFilters = () => {
    updateFilters({
      searchQuery: '',
      resourceType: 'ALL',
      status: 'ALL',
      departmentId: 'ALL',
      sortBy: 'status',
      sortOrder: 'asc',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <KineticPageHeader
        title="Fleet Registry"
        subtitle="Monitor unit readiness and manage emergency response vehicles in real time."
        marqueeText="FLEET RESOURCE REGISTRY"
        icon={<Truck className="w-5 h-5" />}
        actions={
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={refetch}
              className="w-9 h-9 rounded-full bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] text-zinc-300 hover:text-white flex items-center justify-center transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="flex items-center bg-[#141418] border border-white/[0.08] rounded-full p-1 gap-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-full transition ${viewMode === 'table' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                title="Table View"
              >
                <LayoutList className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-full transition ${viewMode === 'grid' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
            <Link
              to="/resources/create"
              className="editorial-btn-primary px-5 py-2.5 inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Register Unit
            </Link>
          </div>
        }
      />

      <ResourceStats resources={resources} />

      <ResourceFilters
        filters={filters}
        onChange={updateFilters}
        onReset={handleResetFilters}
      />

      {error && (
        <ErrorState
          title="Unable to Access Fleet Registry"
          message={error}
          onRetry={refetch}
        />
      )}

      {!error && (
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          <span>
            Showing <strong className="text-zinc-200">{resources.length}</strong> fleet unit{resources.length !== 1 ? 's' : ''}
          </span>
          {(filters.searchQuery || (filters.resourceType && filters.resourceType !== 'ALL') || (filters.status && filters.status !== 'ALL')) && (
            <button onClick={handleResetFilters} className="text-blue-400 hover:text-blue-300 font-semibold transition">
              Clear Filters
            </button>
          )}
        </div>
      )}

      {!error && (
        viewMode === 'table' ? (
          <ResourceTable resources={resources} loading={loading} />
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : resources.length === 0 ? (
          <EmptyState
            title="No Fleet Units Match Filters"
            description="Try adjusting your search or status filter criteria."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {resources.map((r) => <ResourceCard key={r.id} resource={r} />)}
          </div>
        )
      )}
    </div>
  );
}
