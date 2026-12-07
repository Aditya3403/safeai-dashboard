
import { Activity, Server } from "lucide-react";

interface Props {
  attentionCount: number;
  serviceCount: number;
}

export default function OperationalInsight({
  attentionCount,
  serviceCount,
}: Props) {
  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 lg:col-span-2">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
            <Activity size={18} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-emerald-950">
              Operational insight
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">
              {attentionCount > 0
                ? `${attentionCount} service(s) require attention based on the selected period. Review their error rates and P95 latency in the performance table below.`
                : "No services currently cross the defined error-rate or latency attention thresholds for this selection."}
            </p>

            <p className="mt-2 text-xs text-emerald-800/70">
              Attention thresholds: error rate ≥ 1% or average P95
              latency ≥ 500 ms.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Server size={17} className="text-slate-500" />
          <h3 className="text-sm font-semibold">
            Services monitored
          </h3>
        </div>

        <p className="mt-3 text-3xl font-bold">
          {serviceCount}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Distinct service names in current results
        </p>
      </div>
    </section>
  );
}
