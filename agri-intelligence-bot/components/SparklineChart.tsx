import React from 'react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

interface SparklineChartProps {
  data: { Year: number; Yield: number }[];
  dataKey: string;
  strokeColor: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-text p-2 rounded shadow-lg text-sm text-white opacity-90">
          <p className="font-semibold">Year: {label}</p>
          <p className="font-mono">
            Yield: {payload[0].value.toFixed(2)} t/ha
          </p>
        </div>
      );
    }
    return null;
};

const SparklineChart: React.FC<SparklineChartProps> = ({ data, dataKey, strokeColor }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <Tooltip 
            content={<CustomTooltip />}
            cursor={{ stroke: 'var(--primary-color)', strokeWidth: 1, strokeDasharray: '3 3' }}
            wrapperStyle={{ zIndex: 10 }}
        />
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke={strokeColor}
          strokeWidth={2.5}
          dot={false}
          isAnimationActive={true}
          animationDuration={750}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default SparklineChart;
