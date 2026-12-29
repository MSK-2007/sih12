import { useParams, Link } from 'react-router-dom';
import { useResource } from '../hooks/useResource';
import { ResourceDetails } from '../components/resources/ResourceDetails';
import { ErrorState } from '../components/ui/States';
import { ResourceStatus } from '../types/resource';
import { ArrowLeft, Truck } from 'lucide-react';

export default function ResourceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { resource, loading, error, refetch, changeStatus } = useResource(id);

  const handleStatusChange = async (newStatus: ResourceStatus): Promise<boolean> => {
    return await changeStatus(newStatus);
  };

  if (loading) {
    return (
      <div className="p-16 text-center max-w-4xl mx-auto space-y-3">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-mono text-zinc-400 text-xs uppercase tracking-[0.14em]">
          Loading Fleet Unit Specifications...
        </p>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="max-w-xl mx-auto my-12 px-4">
        <ErrorState
          title="Resource Not Found"
          message={error || 'The requested resource unit could not be located.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <div className="flex items-center gap-3 pb-5 border-b border-white/[0.08]">
        <Link
          to="/resources"
          className="w-9 h-9 rounded-full bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] flex items-center justify-center text-zinc-300 hover:text-white transition"
          title="Back to Fleet Registry"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            // FLEET UNIT PROFILE
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase flex items-center gap-2">
            <Truck className="w-4 h-4 text-blue-400" />
            <span>{resource.resourceCode}</span>
          </h1>
        </div>
      </div>

      <ResourceDetails
        resource={resource}
        onStatusChange={handleStatusChange}
        onRefetch={refetch}
      />
    </div>
  );
}
