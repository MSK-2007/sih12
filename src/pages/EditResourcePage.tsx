import { useParams, Link } from 'react-router-dom';
import { useResource } from '../hooks/useResource';
import { ResourceForm } from '../components/resources/ResourceForm';
import { ErrorState } from '../components/ui/States';
import { UpdateResourceInput } from '../types/resource';
import { ArrowLeft, Edit2 } from 'lucide-react';

export default function EditResourcePage() {
  const { id } = useParams<{ id: string }>();
  const { resource, loading, error, refetch, editResource } = useResource(id);

  const handleSubmit = async (data: UpdateResourceInput): Promise<boolean> => {
    return await editResource(data);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="font-mono text-zinc-400 text-xs uppercase tracking-[0.14em]">
          Loading Fleet Data...
        </p>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="space-y-4 px-4 sm:px-6 py-8 max-w-4xl mx-auto">
        <Link to="/resources" className="font-mono text-xs text-blue-400 hover:text-blue-300 inline-flex items-center gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Fleet Registry
        </Link>
        <ErrorState
          title="Resource Not Found"
          message={error || 'Unable to load this resource unit for editing.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 pb-5 border-b border-white/[0.08]">
        <Link
          to={`/resources/${id}`}
          className="w-9 h-9 rounded-full bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] flex items-center justify-center text-zinc-300 hover:text-white transition"
          title="Back to Resource Details"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            // EDIT UNIT SPECIFICATION
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase flex items-center gap-2">
            <Edit2 className="w-4 h-4 text-blue-400" />
            <span>{resource.resourceCode}</span>
          </h1>
        </div>
      </div>

      <div className="editorial-card p-6 sm:p-8">
        <ResourceForm
          mode="edit"
          initialData={resource}
          onSubmit={handleSubmit as any}
        />
      </div>
    </div>
  );
}
