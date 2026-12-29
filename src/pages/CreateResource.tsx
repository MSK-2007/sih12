import { ResourceForm } from '../components/resources/ResourceForm';
import { CreateResourceInput } from '../types/resource';
import { createResource } from '../services/resources';
import { Truck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CreateResource() {
  const handleSubmit = async (data: CreateResourceInput): Promise<boolean> => {
    await createResource(data);
    return true;
  };

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 max-w-4xl mx-auto animate-fade-in">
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
            // FLEET ONBOARDING
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase flex items-center gap-2">
            <Truck className="w-4 h-4 text-blue-400" />
            <span>Register Fleet Resource Unit</span>
          </h1>
        </div>
      </div>

      <div className="editorial-card p-6 sm:p-8">
        <ResourceForm
          mode="create"
          onSubmit={handleSubmit as any}
        />
      </div>
    </div>
  );
}
