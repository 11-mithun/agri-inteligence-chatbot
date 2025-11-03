import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AnalysisResult, CropData } from '../types';

interface HistoricalTrendChartProps {
    analysis: AnalysisResult;
    allData: CropData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 border border-border-color rounded shadow-md text-sm">
        <p className="font-semibold">Year: {label}</p>
        {payload.map((pld: any) => (
          <p key={pld.dataKey} style={{ color: pld.color }}>
            {pld.name}: {pld.value.toFixed(2)} {pld.dataKey === 'Yield' ? 'tons/ha' : 'tons'}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const HistoricalTrendChart: React.FC<HistoricalTrendChartProps> = ({ analysis, allData }) => {
    const { Crop, State_Name, Season } = analysis.params;
    
    const historicalData = allData
        .filter(d => 
            d.Crop === Crop &&
            d.State_Name === State_Name &&
            d.Season.trim() === Season.trim()
        )
        .sort((a, b) => a.Year - b.Year);

    if (historicalData.length < 2) {
        return (
            <div className="flex items-center justify-center h-full text-center text-gray-500">
                <p className="text-sm">Not enough historical data to display a trend for this selection.</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
                data={historicalData}
                margin={{ top: 5, right: 20, left: -5, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="Year" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: 'Yield (t/ha)', angle: -90, position: 'insideLeft', offset: 15, style: {fontSize: '12px', fill: '#4B5563'} }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'Production (t)', angle: 90, position: 'insideRight', offset: 15, style: {fontSize: '12px', fill: '#4B5563'} }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{fontSize: "12px"}}/>
                <Line yAxisId="left" type="monotone" dataKey="Yield" stroke="#1a7469" strokeWidth={2} name="Yield (tons/ha)" />
                <Line yAxisId="right" type="monotone" dataKey="Production" stroke="#f4a261" strokeWidth={2} name="Production (tons)" />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default HistoricalTrendChart;
