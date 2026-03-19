"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type ChartData = {
  name: string;
  value: number;
};

type DashboardChartProps = {
  data: ChartData[];
};

export default function DashboardChart({ data }: DashboardChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[200px] w-full text-text-secondary/40 text-xs uppercase tracking-widest border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
        Sem dados para exibir
      </div>
    );
  }

  return (
    <div className="h-[200px] w-full mt-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data.slice(0, 5)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 'bold' }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 'bold' }}
            tickFormatter={(value) => `${value} pts`}
          />
          <Tooltip 
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            contentStyle={{ 
              backgroundColor: '#1E293B', 
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
            itemStyle={{ color: '#04D361' }}
          />
          <Bar 
            dataKey="value" 
            fill="#04D361" 
            radius={[4, 4, 0, 0]} 
            barSize={32}
            className="animate-in fade-in slide-in-from-bottom-10 duration-1000"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
