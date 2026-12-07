
import { AlertTriangle } from "lucide-react";
import { DataQuality } from "@/types/dashboard";

interface Props {
  quality: DataQuality;
}

export default function DataQualityPanel({ quality }: Props) {
  const items = [
    {
      value: quality.missingLatency,
      label: "Missing P95 latency",
    },
    {
      value: quality.negativeCosts,
      label: "Negative cost records",
    },
    {
      value: quality.duplicates,
      label: "Duplicate date/service/region keys",
    },
  ];

  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={19}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div className="w-full">
          <h3 className="text-sm font-semibold text-amber-950">
            Data quality checks
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-amber-900/70">
            Some records contain inconsistencies. These are surfaced
            without silently modifying the original data.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-amber-200/70 bg-white p-3"
              >
                <p className="text-xl font-bold text-amber-800">
                  {item.value}
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
