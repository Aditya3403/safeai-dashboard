
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: {
    service: string;
    cost: number;
  }[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

export default function CostByServiceChart({ data }: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="text-sm font-semibold">
          Cost by Service
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Total recorded infrastructure expenditure
        </p>
      </div>

      <div className="h-[280px] w-full">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 5, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eaeef2"
              />

              <XAxis
                dataKey="service"
                tick={{ fontSize: 9, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                angle={-20}
                textAnchor="end"
                height={65}
              />

              <YAxis
                tickFormatter={(value) => `$${value}`}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                width={45}
              />

              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value)),
                  "Cost",
                ]}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />

              <Bar
                dataKey="cost"
                fill="#6366f1"
                radius={[5, 5, 0, 0]}
                maxBarSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No data available for the selected filters.
          </div>
        )}
      </div>
    </div>
  );
}
