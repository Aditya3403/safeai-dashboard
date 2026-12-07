
"use client";

import { useMemo, useState } from "react";

import {
  Zap,
  AlertTriangle,
  Activity,
  DollarSign,
} from "lucide-react";

import rawData from "@/data/service-usage.json";

import { ServiceRecord } from "@/types/dashboard";

import DashboardHeader from "@/components/DashboardHeader";
import DashboardFilters from "@/components/DashboardFilters";
import MetricCard from "@/components/MetricCard";
import OperationalInsight from "@/components/OperationalInsight";
import RequestTrendChart from "@/components/RequestTrendChart";
import CostByServiceChart from "@/components/CostByServiceChart";
import ServicePerformanceTable from "@/components/ServicePerformanceTable";
import DataQualityPanel from "@/components/DataQualityPanel";

const data = rawData as ServiceRecord[];

const MIN_DATE = "2026-10-01";
const MAX_DATE = "2026-10-30";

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
  // Filter states
  const [startDate, setStartDate] = useState(MIN_DATE);
  const [endDate, setEndDate] = useState(MAX_DATE);

  const [service, setService] = useState("all");
  const [search, setSearch] = useState("");

  // Unique service names
  const services = useMemo(
    () =>
      [...new Set(data.map((item) => item.service))].sort(),
    []
  );

  // Filter data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesDate =
        item.date >= startDate &&
        item.date <= endDate;

      const matchesService =
        service === "all" ||
        item.service === service;

      const query = search.toLowerCase().trim();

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
  }, [startDate, endDate, service, search]);

  // Calculate dashboard KPIs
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
        (value): value is number => value !== null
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

  // Daily request trend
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

  // Service-wise aggregation
  const serviceStats = useMemo(() => {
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
      if (!grouped[item.service]) {
        grouped[item.service] = {
          service: item.service,
          region: item.region,
          requests: 0,
          errors: 0,
          cost: 0,
          latencies: [],
          records: 0,
        };
      }

      const current = grouped[item.service];

      current.requests += item.requests;
      current.errors += item.errors;
      current.cost += item.cost_usd;
      current.records += 1;

      if (item.p95_ms !== null) {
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

  // Cost chart data
  const costChart = useMemo(() => {
    return [...serviceStats]
      .sort((a, b) => b.cost - a.cost)
      .map((item) => ({
        service: item.service,
        cost: Number(item.cost.toFixed(2)),
      }));
  }, [serviceStats]);

  // Identify services requiring attention
  const attentionCount = useMemo(() => {
    return serviceStats.filter(
      (item) =>
        item.errorRate >= 1 ||
        item.avgLatency >= 500
    ).length;
  }, [serviceStats]);

  // Data quality checks
  const quality = useMemo(() => {
    const missingLatency = filteredData.filter(
      (item) => item.p95_ms === null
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

  // Reset all filters
  const resetFilters = () => {
    setStartDate(MIN_DATE);
    setEndDate(MAX_DATE);
    setService("all");
    setSearch("");
  };

  const hasFilters =
    startDate !== MIN_DATE ||
    endDate !== MAX_DATE ||
    service !== "all" ||
    search !== "";

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">

      <DashboardHeader />

      <div className="mx-auto max-w-[1440px] space-y-6 px-5 py-8 lg:px-10">

        {/* Page heading */}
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
            October 2026 · {filteredData.length} records
          </div>
        </section>

        {/* Filters */}
        <DashboardFilters
          search={search}
          setSearch={setSearch}
          service={service}
          setService={setService}
          services={services}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          minDate={MIN_DATE}
          maxDate={MAX_DATE}
          totalRecords={data.length}
          filteredRecords={filteredData.length}
          hasFilters={hasFilters}
          resetFilters={resetFilters}
        />

        {/* KPI cards */}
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

        {/* Operational insights */}
        <OperationalInsight
          attentionCount={attentionCount}
          serviceCount={serviceStats.length}
        />

        {/* Charts */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">

          <RequestTrendChart data={dailyTrend} />

          <CostByServiceChart data={costChart} />

        </section>

        {/* Service table */}
        <ServicePerformanceTable data={serviceStats} />

        {/* Data quality */}
        <DataQualityPanel quality={quality} />

        {/* Footer */}
        <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
          <p>OpsMonitor · Service Analytics Dashboard</p>

          <p>
            Dataset: October 2026 · {data.length} records
          </p>
        </footer>

      </div>
    </main>
  );
}
