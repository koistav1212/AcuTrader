"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { TrendingUp } from "lucide-react";

export default function PricePathChart({ forecastData, referencePrice }: { forecastData: any[], referencePrice?: number }) {
  if (!forecastData || forecastData.length === 0) return null;

  // Expecting { date, expected_price }
  const data = forecastData.map((day) => ({
    date: day.date,
    price: day.expected_price || 0,
    return_percent: day.expected_return_percent || 0,
    confidence: day.confidence || 0,
  }));

  // Calculate min and max for Y-axis domain
  const prices = data.map(d => d.price);
  if (referencePrice) prices.push(referencePrice);
  
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const padding = (maxPrice - minPrice) * 0.5 || maxPrice * 0.05;

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm h-full flex flex-col">
      <h3 className="text-lg font-semibold text-[var(--text)] mb-4 border-b border-[var(--border)] pb-2 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-[var(--info)]" /> 
        Expected Price Path
      </h3>
      <div className="flex-grow w-full mt-2 min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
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
              domain={[minPrice - padding, maxPrice + padding]}
              tickFormatter={(tick) => `$${tick.toFixed(2)}`} 
              stroke="var(--text-secondary)" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'var(--text-secondary)' }} 
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--surface-solid)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
              itemStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
              labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
              formatter={(value: number, name: string, props: any) => {
                if (name === "price") {
                  return [`$${value.toFixed(2)}`, "Expected Price"];
                }
                return [value, name];
              }}
            />
            {referencePrice && (
              <ReferenceLine y={referencePrice} stroke="var(--text-secondary)" strokeDasharray="3 3" opacity={0.5} />
            )}
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="var(--info)" 
              strokeWidth={3}
              dot={{ r: 4, fill: "var(--info)", strokeWidth: 2, stroke: "var(--surface-solid)" }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
