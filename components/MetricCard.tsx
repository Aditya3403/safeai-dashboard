
import { ReactNode } from "react";

interface Props {
  title: string;
  value: string;
  description: string;
  icon: ReactNode;
  iconClass: string;
}

export default function MetricCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">
          {title}
        </span>

        <div className={`rounded-lg p-2 ${iconClass}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}
