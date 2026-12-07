
import { useState } from "react";
import { Server } from "lucide-react";
import { ServiceStats } from "@/types/dashboard";

interface Props {
  data: ServiceStats[];
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(Math.round(value));

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

export default function ServicePerformanceTable({ data }: Props) {
  const [sortBy, setSortBy] = useState("errors");

  const sortedData = [...data].sort((a, b) => {
    if (sortBy === "requests") return b.requests - a.requests;
    if (sortBy === "cost") return b.cost - a.cost;
    if (sortBy === "latency") return b.avgLatency - a.avgLatency;

    return b.errorRate - a.errorRate;
  });

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold">
            Service Performance
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Aggregated service-level performance for the selected period
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">
            Sort by:
          </span>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500"
          >
            <option value="errors">Error rate</option>
            <option value="requests">Requests</option>
            <option value="latency">Latency</option>
            <option value="cost">Cost</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-slate-50">
            <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3">Service</th>
              <th className="px-5 py-3">Region</th>
              <th className="px-5 py-3">Requests</th>
              <th className="px-5 py-3">Errors</th>
              <th className="px-5 py-3">Error rate</th>
              <th className="px-5 py-3">Avg P95</th>
              <th className="px-5 py-3">Cost</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {sortedData.map((item) => {
              const needsAttention =
                item.errorRate >= 1 || item.avgLatency >= 500;

              return (
                <tr
                  key={item.service}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                        <Server size={15} />
                      </div>

                      <span className="text-sm font-semibold">
                        {item.service}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-500">
                    {item.region}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium tabular-nums">
                    {formatNumber(item.requests)}
                  </td>

                  <td className="px-5 py-4 text-sm tabular-nums">
                    {formatNumber(item.errors)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        item.errorRate >= 1
                          ? "text-rose-600"
                          : "text-emerald-700"
                      }`}
                    >
                      {item.errorRate.toFixed(2)}%
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm tabular-nums">
                    {Math.round(item.avgLatency)} ms
                  </td>

                  <td className="px-5 py-4 text-sm font-medium tabular-nums">
                    {formatCurrency(item.cost)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        needsAttention
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {needsAttention ? "Attention" : "Healthy"}
                    </span>
                  </td>
                </tr>
              );
            })}

            {sortedData.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-12 text-center text-sm text-slate-400"
                >
                  No services found. Try changing your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
        Showing {sortedData.length} services
      </div>
    </section>
  );
}
