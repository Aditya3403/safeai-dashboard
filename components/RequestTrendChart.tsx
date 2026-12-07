
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: {
    date: string;
    requests: number;
    errors: number;
  }[];
}

const formatDate = (date: string) =>
  new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(Math.round(value));

export default function RequestTrendChart({ data }: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="text-sm font-semibold">
          Daily Request Volume
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Total requests and errors across services
        </p>
      </div>

      <div className="h-[280px] w-full">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="requestGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#10b981"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="95%"
                    stopColor="#10b981"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eaeef2"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                minTickGap={20}
              />

              <YAxis
                tickFormatter={(value) =>
                  `${(value / 1000).toFixed(0)}k`
                }
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                width={40}
              />

              <Tooltip
                labelFormatter={(label) =>
                  formatDate(String(label))
                }
                formatter={(value, name) => [
                  formatNumber(Number(value)),
                  name === "requests" ? "Requests" : "Errors",
                ]}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />

              <Area
                type="monotone"
                dataKey="requests"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#requestGradient)"
                activeDot={{ r: 4 }}
              />

              <Area
                type="monotone"
                dataKey="errors"
                stroke="#f87171"
                strokeWidth={1.5}
                fill="transparent"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No data available for the selected filters.
          </div>
        )}
      </div>

      <div className="mt-3 flex gap-5 text-xs text-slate-500">
        <span>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Requests
        </span>

        <span>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-rose-400" />
          Errors
        </span>
      </div>
    </div>
  );
}
