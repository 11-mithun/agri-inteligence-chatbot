import React from 'react';

interface GaugeProps {
  label: string;
  value: number;
  maxValue?: number;
  unit?: string;
  tooltipText?: string;
}

const InfoIcon: React.FC<{ tooltipText: string }> = ({ tooltipText }) => (
    <div className="relative flex items-center group">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="absolute bottom-full mb-2 w-64 flex-col items-center hidden group-hover:flex z-10">
            <span className="relative z-10 p-2 text-xs leading-none text-white whitespace-pre-wrap bg-black shadow-lg rounded-md text-center">
                {tooltipText}
            </span>
            <div className="w-3 h-3 -mt-2 rotate-45 bg-black"></div>
        </div>
    </div>
);


const Gauge: React.FC<GaugeProps> = ({ label, value, maxValue = 100, unit = "%", tooltipText }) => {
  const percentage = Math.min(100, Math.max(0, (value / maxValue) * 100));
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentage / 100) * (circumference / 2);

  return (
    <div className="bg-white/80 p-4 rounded-xl flex flex-col items-center justify-center border border-slate-300/70 shadow-md">
      <div className="flex items-center space-x-1.5 mb-2">
        <h3 className="text-sm font-medium text-gray-500">{label}</h3>
        {tooltipText && <InfoIcon tooltipText={tooltipText} />}
      </div>
      <div className="relative w-40 h-20 overflow-hidden">
        <svg className="w-full h-full" viewBox="0 0 100 50">
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            strokeWidth="10"
            className="text-gray-200"
          />
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            strokeWidth="10"
            className="text-primary"
            strokeDasharray={circumference / 2}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          />
        </svg>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
          <span className="text-2xl font-bold text-dark-text">{value.toFixed(1)}</span>
          <span className="text-sm text-gray-500">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default Gauge;