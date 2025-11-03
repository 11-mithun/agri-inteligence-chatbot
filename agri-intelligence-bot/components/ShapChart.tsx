import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ShapDataPoint { 
    feature: string;
    value: number;
    originalValue?: number;
}

interface ShapChartProps {
  data: { feature: string; value: number }[];
  showAbsolute: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const originalValue = payload[0].payload.originalValue;
    return (
      <div className="bg-white p-2 border border-border-color rounded shadow-md text-sm">
        <p className="font-semibold">{label}</p>
        <p className={`font-mono ${originalValue > 0 ? 'text-green-600' : 'text-red-600'}`}>
          Impact: {originalValue.toFixed(4)}
        </p>
      </div>
    );
  }
  return null;
};


const ShapChart: React.FC<ShapChartProps> = ({ data, showAbsolute }) => {
    const processedData = useMemo<ShapDataPoint[]>(() => {
        const sorted = [...data].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
        if (showAbsolute) {
            return sorted.map(d => ({
                ...d,
                originalValue: d.value,
                value: Math.abs(d.value)
            }));
        }
        return sorted.map(d => ({ ...d, originalValue: d.value }));
    }, [data, showAbsolute]);
    
    const domain = showAbsolute ? [0, 0.5] as [number, number] : [-0.5, 0.5] as [number, number];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={processedData}
        layout="vertical"
        margin={{
          top: 5,
          right: 30,
          left: 40,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" domain={domain} tick={{ fontSize: 10 }} allowDataOverflow={true} />
        <YAxis dataKey="feature" type="category" width={100} tick={{ fontSize: 12 }} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}/>
        <Bar dataKey="value">
            {processedData.map((entry, index) => (
                <Cell 
                    key={`cell-${index}`} 
                    fill={showAbsolute ? 'var(--primary-color)' : (entry.originalValue! > 0 ? '#2c6e49' : '#ff8c42')} 
                />
            ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ShapChart;