"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const POOL_COLORS = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];

interface ForecastChartProps {
  data: Record<string, number | string | boolean | undefined>[];
  poolNames: string[];
  showForecast: boolean;
  forecastPool: string;
  xAxisLabel?: string;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({
  data,
  poolNames,
  showForecast,
  forecastPool,
  xAxisLabel,
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="step"
          tick={{ fontSize: 9 }}
          label={xAxisLabel ? { value: xAxisLabel, position: "insideBottomRight", offset: -2, fontSize: 9 } : undefined}
        />
        <YAxis tick={{ fontSize: 9 }} />
        <Tooltip contentStyle={{ fontSize: "10px" }} />
        <Legend wrapperStyle={{ fontSize: "9px" }} />
        {poolNames.map((name, idx) => (
          <Line
            key={name}
            type="monotone"
            dataKey={name}
            stroke={POOL_COLORS[idx % POOL_COLORS.length]}
            strokeWidth={2}
            dot={false}
          />
        ))}
        {showForecast && forecastPool && (
          <Line
            type="monotone"
            dataKey={`${forecastPool} (Forecast)`}
            stroke="#8b5cf6"
            strokeDasharray="4 4"
            strokeWidth={2.5}
            dot={false}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
};
