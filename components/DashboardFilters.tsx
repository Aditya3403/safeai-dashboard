
import { Search, Filter, RefreshCcw } from "lucide-react";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  service: string;
  setService: (value: string) => void;
  services: string[];
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
  minDate: string;
  maxDate: string;
  totalRecords: number;
  filteredRecords: number;
  hasFilters: boolean;
  resetFilters: () => void;
}

export default function DashboardFilters({
  search,
  setSearch,
  service,
  setService,
  services,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  minDate,
  maxDate,
  totalRecords,
  filteredRecords,
  hasFilters,
  resetFilters,
}: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Filter size={15} className="text-slate-500" />

        <h3 className="text-sm font-semibold">Filters</h3>

        {hasFilters && (
          <button
            onClick={resetFilters}
            className="ml-auto flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            <RefreshCcw size={12} />
            Reset filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Search service or region
          </label>

          <Search
            size={15}
            className="absolute left-3 top-[34px] text-slate-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. auth-api, ap-south-1"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Service
          </label>

          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">All services</option>

            {services.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            From date
          </label>

          <input
            type="date"
            min={minDate}
            max={endDate}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            To date
          </label>

          <input
            type="date"
            min={startDate}
            max={maxDate}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-800">
            {filteredRecords}
          </span>{" "}
          of {totalRecords} records
        </p>

        {hasFilters && (
          <span className="flex items-center gap-1 text-xs text-emerald-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-[10px]">
              ✓
            </span>
            Filters applied
          </span>
        )}
      </div>
    </section>
  );
}
