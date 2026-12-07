
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Zap,
  AlertTriangle,
  Activity,
  DollarSign,
} from "lucide-react";

import type {
  ServiceRecord,
  ServiceStats,
} from "@/types/dashboard";

import DashboardHeader from "@/components/DashboardHeader";
import DashboardFilters from "@/components/DashboardFilters";
import MetricCard from "@/components/MetricCard";
import OperationalInsight from "@/components/OperationalInsight";
import RequestTrendChart from "@/components/RequestTrendChart";
import CostByServiceChart from "@/components/CostByServiceChart";
import ServicePerformanceTable from "@/components/ServicePerformanceTable";
import DataQualityPanel from "@/components/DataQualityPanel";

// API response type
interface UsageApiResponse {
  success: boolean;
  count: number;
  data: ServiceRecord[];
  message?: string;
}

// Formatting helpers
const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(Math.round(value));

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const average = (values: number[]) =>
  values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : 0;

export default function DashboardPage() {


  const [data, setData] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [service, setService] = useState("all");
  const [search, setSearch] = useState("");


  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsageData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api", {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `API request failed with status ${response.status}`
          );
        }

        const result: UsageApiResponse = await response.json();

        if (
          !result.success ||
          !Array.isArray(result.data)
        ) {
          throw new Error(
            result.message || "Invalid API response"
          );
        }

        setData(result.data);
      } catch (err) {
        if (
          err instanceof Error &&
          err.name !== "AbortError"
        ) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchUsageData();

    return () => controller.abort();
  }, [retryCount]);


  const minDate = useMemo(() => {
    if (!data.length) return "";

    return data.reduce(
      (min, item) =>
        item.date < min ? item.date : min,
      data[0].date
    );
  }, [data]);

  const maxDate = useMemo(() => {
    if (!data.length) return "";

    return data.reduce(
      (max, item) =>
        item.date > max ? item.date : max,
      data[0].date
    );
  }, [data]);

  const effectiveStartDate = startDate || minDate;
  const effectiveEndDate = endDate || maxDate;

  const services = useMemo(() => {
    return [
      ...new Set(data.map((item) => item.service)),
    ].sort();
  }, [data]);

  const filteredData = useMemo(() => {
    const query = search.toLowerCase().trim();

    return data.filter((item) => {
      const matchesDate =
        item.date >= effectiveStartDate &&
        item.date <= effectiveEndDate;

      const matchesService =
        service === "all" ||
        item.service === service;

      const matchesSearch =
        !query ||
        item.service.toLowerCase().includes(query) ||
        item.region.toLowerCase().includes(query);

      return (
        matchesDate &&
        matchesService &&
        matchesSearch
      );
    });
  }, [
    data,
    effectiveStartDate,
    effectiveEndDate,
    service,
    search,
  ]);

  const metrics = useMemo(() => {
    const requests = filteredData.reduce(
      (sum, item) => sum + item.requests,
      0
    );

    const errors = filteredData.reduce(
      (sum, item) => sum + item.errors,
      0
    );

    const cost = filteredData.reduce(
      (sum, item) => sum + item.cost_usd,
      0
    );

    const latencies = filteredData
      .map((item) => item.p95_ms)
      .filter(
        (value): value is number =>
          value !== null && value !== undefined
      );

    return {
      requests,
      errors,
      cost,

      errorRate: requests
        ? (errors / requests) * 100
        : 0,

      avgLatency: average(latencies),

      records: filteredData.length,
    };
  }, [filteredData]);

  const dailyTrend = useMemo(() => {
    const grouped: Record<
      string,
      {
        date: string;
        requests: number;
        errors: number;
      }
    > = {};

    filteredData.forEach((item) => {
      if (!grouped[item.date]) {
        grouped[item.date] = {
          date: item.date,
          requests: 0,
          errors: 0,
        };
      }

      grouped[item.date].requests += item.requests;
      grouped[item.date].errors += item.errors;
    });

    return Object.values(grouped).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [filteredData]);

  const serviceStats = useMemo<ServiceStats[]>(() => {
    const grouped: Record<
      string,
      {
        service: string;
        region: string;
        requests: number;
        errors: number;
        cost: number;
        latencies: number[];
        records: number;
      }
    > = {};

    filteredData.forEach((item) => {
      const key = `${item.service}||${item.region}`;

      if (!grouped[key]) {
        grouped[key] = {
          service: item.service,
          region: item.region,
          requests: 0,
          errors: 0,
          cost: 0,
          latencies: [],
          records: 0,
        };
      }

      const current = grouped[key];

      current.requests += item.requests;
      current.errors += item.errors;
      current.cost += item.cost_usd;
      current.records += 1;

      if (
        item.p95_ms !== null &&
        item.p95_ms !== undefined
      ) {
        current.latencies.push(item.p95_ms);
      }
    });

    return Object.values(grouped).map((item) => ({
      ...item,

      errorRate: item.requests
        ? (item.errors / item.requests) * 100
        : 0,

      avgLatency: average(item.latencies),
    }));
  }, [filteredData]);

  const costChart = useMemo(() => {
    const grouped: Record<string, number> = {};

    serviceStats.forEach((item) => {
      grouped[item.service] =
        (grouped[item.service] || 0) + item.cost;
    });

    return Object.entries(grouped)
      .map(([service, cost]) => ({
        service,
        cost: Number(cost.toFixed(2)),
      }))
      .sort((a, b) => b.cost - a.cost);
  }, [serviceStats]);

  const attentionCount = useMemo(() => {
    return serviceStats.filter(
      (item) =>
        item.errorRate >= 1 ||
        item.avgLatency >= 500
    ).length;
  }, [serviceStats]);

  const serviceCount = useMemo(() => {
    return new Set(
      serviceStats.map((item) => item.service)
    ).size;
  }, [serviceStats]);

  const quality = useMemo(() => {
    const missingLatency = filteredData.filter(
      (item) =>
        item.p95_ms === null ||
        item.p95_ms === undefined
    ).length;

    const negativeCosts = filteredData.filter(
      (item) => item.cost_usd < 0
    ).length;

    const seen = new Set<string>();

    let duplicates = 0;

    filteredData.forEach((item) => {
      const key = `${item.date}|${item.service}|${item.region}`;

      if (seen.has(key)) {
        duplicates++;
      } else {
        seen.add(key);
      }
    });

    return {
      missingLatency,
      negativeCosts,
      duplicates,
    };
  }, [filteredData]);

  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
    setService("all");
    setSearch("");
  };

  const hasFilters =
    effectiveStartDate !== minDate ||
    effectiveEndDate !== maxDate ||
    service !== "all" ||
    search.trim() !== "";


  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />

          <p className="text-sm font-semibold text-slate-700">
            Loading service analytics...
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Fetching data from the API
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-5">
        <div className="w-full max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle size={22} />
          </div>

          <h2 className="text-lg font-bold text-slate-900">
            Unable to load dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>

          <button
            onClick={() => setRetryCount((prev) => prev + 1)}
            className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">

      <DashboardHeader />

      <div className="mx-auto max-w-[1440px] space-y-6 px-5 py-8 lg:px-10">

        {/* Page Heading */}

        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
              Operations overview
            </p>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Service Usage Dashboard
            </h2>

            <p className="mt-1.5 text-sm text-slate-500">
              Monitor service traffic, reliability, performance and infrastructure costs.
            </p>
          </div>

          <div className="text-xs text-slate-500">
            {minDate && maxDate
              ? `${minDate} to ${maxDate} · ${filteredData.length} records`
              : "No dataset available"}
          </div>
        </section>

        {/* Filters */}

        <DashboardFilters
          search={search}
          setSearch={setSearch}
          service={service}
          setService={setService}
          services={services}
          startDate={effectiveStartDate}
          setStartDate={setStartDate}
          endDate={effectiveEndDate}
          setEndDate={setEndDate}
          minDate={minDate}
          maxDate={maxDate}
          totalRecords={data.length}
          filteredRecords={filteredData.length}
          hasFilters={hasFilters}
          resetFilters={resetFilters}
        />

        {/* KPI Cards */}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <MetricCard
            title="Total Requests"
            value={formatNumber(metrics.requests)}
            description={`Across ${metrics.records} data records`}
            icon={<Zap size={18} />}
            iconClass="bg-blue-50 text-blue-600"
          />

          <MetricCard
            title="Error Rate"
            value={`${metrics.errorRate.toFixed(2)}%`}
            description={`${formatNumber(metrics.errors)} total errors`}
            icon={<AlertTriangle size={18} />}
            iconClass="bg-rose-50 text-rose-600"
          />

          <MetricCard
            title="Average P95 Latency"
            value={`${Math.round(metrics.avgLatency)} ms`}
            description="Average of available daily P95 measurements"
            icon={<Activity size={18} />}
            iconClass="bg-violet-50 text-violet-600"
          />

          <MetricCard
            title="Total Infrastructure Cost"
            value={formatCurrency(metrics.cost)}
            description="Recorded cost in USD"
            icon={<DollarSign size={18} />}
            iconClass="bg-amber-50 text-amber-600"
          />

        </section>

        {/* Operational Insights */}

        <OperationalInsight
          attentionCount={attentionCount}
          serviceCount={serviceCount}
        />

        {/* Charts */}

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">

          <RequestTrendChart data={dailyTrend} />

          <CostByServiceChart data={costChart} />

        </section>

        {/* Service Performance Table */}

        <ServicePerformanceTable data={serviceStats} />

        {/* Data Quality */}

        <DataQualityPanel quality={quality} />

        {/* Footer */}

        <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
          <p>
            OpsMonitor · Service Analytics Dashboard
          </p>

          <p>
            {data.length} total records · {filteredData.length} displayed
          </p>
        </footer>

      </div>
    </main>
  );
}
