import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AnalysisResult } from '../types';

interface ComparisonChartProps {
    data: AnalysisResult[];
    dataKey: 'yield' | 'waste';
    title: string;
    unit: string;
    color: string;
}

const unitFromDataKey = (dataKey: string) => {
    if (dataKey.includes('yield')) return 'tons/ha';
    if (dataKey.includes('waste')) return 'kilotons';
    return '';
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataKey = payload[0].dataKey.replace('_value', '');
      return (
        <div className="bg-white p-2 border border-gray-200 rounded shadow-md text-sm">
          <p className="font-semibold">{label}</p>
          <p className="font-mono" style={{ color: payload[0].fill }}>
            {`${payload[0].name}: ${payload[0].value.toFixed(2)} ${unitFromDataKey(dataKey)}`}
          </p>
        </div>
      );
    }
    return null;
};


const ComparisonChart: React.FC<ComparisonChartProps> = ({ data, dataKey, title, unit, color }) => {
    const valueKey = `${dataKey}_value`;
    
    const chartData = data.map(item => ({
        name: `${item.params.Crop.substring(0,6)}.. in ${item.params.State_Name.substring(0,7)}..`,
        [valueKey]: item[valueKey],
        fullLabel: `${item.params.Crop} in ${item.params.State_Name}`,
    }));

  return (
    <div className="h-80 w-full">
        <h3 className="text-center font-semibold text-dark-text mb-2">{title}</h3>
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 55 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end"
                    height={70}
                    interval={0}
                    tick={{ fontSize: 10 }}
                 />
                <YAxis tick={{ fontSize: 12 }} unit={unit.includes('tons') ? ' t' : ' kt'} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}/>
                <Legend verticalAlign="top" wrapperStyle={{paddingBottom: '10px'}}/>
                <Bar dataKey={valueKey} name={title} fill={color} />
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
};

export default ComparisonChart;