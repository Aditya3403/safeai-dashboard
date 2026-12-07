
import { Activity } from "lucide-react";

export default function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Activity size={20} />
          </div>

          <div>
            <h1 className="text-sm font-bold tracking-tight">
              OpsMonitor
            </h1>
            <p className="text-[11px] text-slate-500">
              Service analytics
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
