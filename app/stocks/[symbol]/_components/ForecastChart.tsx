"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { BarChart3 } from "lucide-react";

export default function ForecastChart({ forecastData }: { forecastData: any[] }) {
  if (!forecastData || forecastData.length === 0) return null;

  // We expect an array of day objects: { date, bull: 45, neutral: 55, bear: 0 }
  const data = forecastData.map((day) => ({
    date: day.date,
    bull: day.bull || 0,
    neutral: day.neutral || 0,
    bear: day.bear || 0,
  }));

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm h-full flex flex-col">
      <h3 className="text-lg font-semibold text-[var(--text)] mb-4 border-b border-[var(--border)] pb-2 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-[var(--accent)]" /> 
        3-Day Scenario Probability
      </h3>
      <div className="flex-grow w-full mt-2 min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
            <XAxis 
              dataKey="date" 
              stroke="var(--text-secondary)" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'var(--text-secondary)' }} 
              dy={10}
            />
            <YAxis 
              tickFormatter={(tick) => `${tick}%`} 
              stroke="var(--text-secondary)" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'var(--text-secondary)' }} 
            />
            <Tooltip 
              cursor={{ fill: 'var(--surface-muted)', opacity: 0.4 }}
              contentStyle={{ backgroundColor: 'var(--surface-solid)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
              itemStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
              formatter={(value: number, name: string) => {
                const labelMap: Record<string, string> = { bull: "Bull Case", neutral: "Neutral Case", bear: "Bear Case" };
                return [`${value}%`, labelMap[name] || name];
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px', fontSize: '13px', color: 'var(--text-secondary)' }} 
              formatter={(value) => {
                const labelMap: Record<string, string> = { bull: "Bull", neutral: "Neutral", bear: "Bear" };
                return labelMap[value] || value;
              }}
            />
            <Bar dataKey="bull" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="neutral" fill="#64748b" radius={[4, 4, 0, 0]} />
            <Bar dataKey="bear" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
