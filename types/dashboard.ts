
export interface ServiceRecord {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
}

export interface ServiceStats {
  service: string;
  region: string;
  requests: number;
  errors: number;
  cost: number;
  latencies: number[];
  records: number;
  errorRate: number;
  avgLatency: number;
}

export interface DashboardMetrics {
  requests: number;
  errors: number;
  cost: number;
  errorRate: number;
  avgLatency: number;
  records: number;
}

export interface DataQuality {
  missingLatency: number;
  negativeCosts: number;
  duplicates: number;
}
