import { Lock } from "lucide-react";
import type { UpcomingProduct } from "@/data/products";

interface ComingSoonCardProps {
  product: UpcomingProduct;
}

export function ComingSoonCard({ product }: ComingSoonCardProps) {
  return (
    <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6">
      {/* Blurred / locked preview canvas */}
      <div
        aria-hidden="true"
        className="relative mb-5 overflow-hidden rounded-xl border border-slate-800/80 bg-[#090d14] p-4"
      >
        <div className="space-y-2.5 opacity-45 blur-[3px] select-none">
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 rounded bg-sky-400/50" />
            <div className="h-3 w-12 rounded bg-slate-700" />
          </div>
          <div className="h-4 w-3/4 rounded bg-slate-600" />
          <div className="h-3 w-full rounded bg-slate-800" />
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="h-8 rounded-lg bg-slate-800/90" />
            <div className="h-8 rounded-lg bg-slate-800/90" />
            <div className="h-8 rounded-lg bg-indigo-500/20" />
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center bg-[#07090d]/45 backdrop-blur-[2px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#0e131b]/95 px-3 py-1 text-xs font-medium text-slate-300 shadow-lg">
            <Lock className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Locked preview</span>
          </span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {product.category}
          </span>
          <span className="inline-flex items-center rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
            Coming soon
          </span>
        </div>

        <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-100">
          {product.name}
        </h3>

        <p className="mt-2 text-sm text-slate-400">{product.teaser}</p>
      </div>

      <p className="mt-5 border-t border-slate-800/70 pt-3 text-xs font-medium text-slate-500">
        Target window: {product.eta}
      </p>
    </article>
  );
}
