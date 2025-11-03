import React, { useMemo, useState } from 'react';
import { AnalysisResult, CropData } from '../types';
import Gauge from './Gauge';
import ShapChart from './ShapChart';
import WasteComposition from './WasteComposition';
import SparklineChart from './SparklineChart';

interface AnalysisCardProps {
  data: AnalysisResult;
  allData: CropData[];
}

const InfoPill: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className = 'bg-secondary/20 text-secondary-900' }) => (
    <div className={`rounded-full px-4 py-2 text-base shadow-sm transition-transform hover:scale-105 ${className}`}>
        <span className="font-semibold">{label}:</span> {value}
    </div>
);

const getRainfallAnomalyPill = (anomalyValue?: number) => {
    if (anomalyValue === undefined || anomalyValue === 1.0) return null;
    let label = 'Rainfall';
    let value = '';
    if (anomalyValue < 1.0) {
        value = `Drought (-${((1 - anomalyValue) * 100).toFixed(0)}%)`;
    } else {
        value = `Excess (+${((anomalyValue - 1) * 100).toFixed(0)}%)`;
    }
    return <InfoPill label={label} value={value} className="bg-blue-200 text-blue-900" />;
}

const InfoIcon: React.FC<{ tooltipText: string }> = ({ tooltipText }) => (
    <div className="relative flex items-center group">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="absolute bottom-full mb-2 w-72 flex-col items-center hidden group-hover:flex z-10">
            <span className="relative z-10 p-3 text-sm leading-none text-white whitespace-pre-wrap bg-dark-text shadow-lg rounded-md text-center">
                {tooltipText}
            </span>
            <div className="w-3 h-3 -mt-2 rotate-45 bg-dark-text"></div>
        </div>
    </div>
);

const AnalysisCard: React.FC<AnalysisCardProps> = ({ data, allData }) => {
    const [showAbsoluteShap, setShowAbsoluteShap] = useState(false);

    const sparklineData = useMemo(() => {
    const historicalData = allData
        .filter(d =>
            d.Crop === data.params.Crop &&
            d.State_Name === data.params.State_Name &&
            d.Season.trim() === data.params.Season.trim() &&
            d.Year <= data.params.Year
        )
        .sort((a, b) => a.Year - b.Year);
    return historicalData.slice(-7);
  }, [allData, data.params]);

  return (
    <div className="space-y-8 pt-4">
      <div className="flex flex-wrap gap-3">
         <InfoPill label="Crop" value={data.params.Crop} className="bg-primary/20 text-primary-900" />
         <InfoPill label="Location" value={data.params.State_Name} className="bg-primary/20 text-primary-900"/>
         <InfoPill label={data.isPrediction ? "Prediction Year" : "Data Year"} value={data.params.Year} />
         <InfoPill label="Season" value={data.params.Season} />
         {data.params.Soil_Type && <InfoPill label="Soil Type" value={data.params.Soil_Type} />}
         {getRainfallAnomalyPill(data.params.rainfallAnomaly)}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/80 p-5 rounded-xl text-center border border-slate-300/70 shadow-md flex flex-col">
            <h3 className="text-base font-medium text-gray-600">{data.isPrediction ? 'Predicted Yield' : 'Yield'}</h3>
            <p className="text-5xl font-bold text-primary break-words">{data.yield.split(' ')[0]}</p>
            <p className="text-lg text-gray-500">tons/ha</p>
            <div className="flex-1 min-h-[4rem] mt-2">
              {sparklineData.length > 1 ? (
                  <SparklineChart data={sparklineData} dataKey="Yield" strokeColor="var(--primary-color)" />
              ) : (
                  <div className="flex items-center justify-center h-full text-xs text-gray-400 italic">
                      Not enough data for trend
                  </div>
              )}
            </div>
            {data.isPrediction && data.yield_range && (
                <p className="text-xs text-gray-500 mt-1">
                    (95% CI: {data.yield_range[0]} - {data.yield_range[1]} tons/ha)
                </p>
            )}
        </div>
        <div className="bg-white/80 p-5 rounded-xl text-center border border-slate-300/70 shadow-md flex flex-col">
            <h3 className="text-base font-medium text-gray-600">{data.isPrediction ? 'Predicted Waste' : 'Estimated Waste'}</h3>
            <p className="text-5xl font-bold text-accent break-words">{data.waste.split(' ')[0]}</p>
            <p className="text-lg text-gray-500">kilotons</p>
            <div className="flex-1 min-h-[4rem] mt-2"></div>
            {data.isPrediction && data.waste_range && (
                <p className="text-xs text-gray-500 mt-1">
                    (95% CI: {data.waste_range[0]} - {data.waste_range[1]} kilotons)
                </p>
            )}
        </div>
        <div className="bg-white/80 p-5 rounded-xl text-center border border-slate-300/70 shadow-md flex flex-col">
            <h3 className="text-base font-medium text-gray-600">Historical Yield Range</h3>
            <div className="flex-1 flex flex-col items-center justify-center">
                <p className="text-4xl font-bold text-gray-700 pt-2 break-words">
                    {data.historical_yield_range ? `${data.historical_yield_range[0]} - ${data.historical_yield_range[1]}` : 'N/A'}
                </p>
                 <p className="text-lg text-gray-500">
                    tons/ha
                </p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Gauge 
          label="Agronomic Efficiency" 
          value={parseFloat(data.efficiency_score)} 
          tooltipText="Compares the current yield to the historical maximum for this crop and location to measure performance."
        />
        <Gauge 
          label="Market Access Score" 
          value={parseFloat(data.market_access_score)} 
          maxValue={10} 
          unit=""
          tooltipText="Represents the ease of access to markets, impacting profitability and potential for valorization."
        />
        <Gauge 
          label="Valorization Potential" 
          value={parseFloat(data.valorization_potential_score || '75')} 
          tooltipText="An AI-estimated score representing the potential to convert waste into valuable products, based on by-product types and market access."
        />
      </div>
      
      <div>
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h3 className="text-2xl font-semibold text-dark-text">Key Factors Influencing Yield</h3>
              <InfoIcon tooltipText="This chart shows how different factors positively (green) or negatively (orange) impacted the yield prediction relative to the average." />
            </div>
            <div className="flex items-center rounded-lg bg-slate-200 p-0.5 text-sm transition-colors">
                <button onClick={() => setShowAbsoluteShap(false)} className={`px-3 py-1 rounded-md transition-all duration-200 ${!showAbsoluteShap ? 'bg-white shadow-sm' : 'text-slate-600'}`}>Relative</button>
                <button onClick={() => setShowAbsoluteShap(true)} className={`px-3 py-1 rounded-md transition-all duration-200 ${showAbsoluteShap ? 'bg-white shadow-sm' : 'text-slate-600'}`}>Absolute</button>
            </div>
        </div>
        {!showAbsoluteShap && (
             <div className="text-sm text-gray-600 flex items-center space-x-4 px-4 mt-2 mb-3">
                <div className="flex items-center"><span className="w-4 h-4 bg-[#2c6e49] mr-2 rounded-sm"></span>Positive Impact</div>
                <div className="flex items-center"><span className="w-4 h-4 bg-[#ff8c42] mr-2 rounded-sm"></span>Negative Impact</div>
            </div>
        )}
        <div className="bg-white/80 p-4 rounded-xl h-72 border border-slate-300/70 shadow-md mt-3">
           <ShapChart data={data.shap_explanation} showAbsolute={showAbsoluteShap} />
        </div>
      </div>
      
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <h3 className="text-2xl font-semibold text-dark-text">Factors in Waste Generation</h3>
              <InfoIcon tooltipText="This AI-generated summary explains the primary drivers of waste, which is directly linked to yield." />
            </div>
            <div className="bg-accent/10 p-5 rounded-xl border border-accent/20 text-lg text-dark-text shadow-sm">
                <p>{data.waste_explanation_narrative}</p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-semibold mb-3 text-dark-text">Waste Valorization Potential</h3>
            <div className="bg-secondary/10 p-5 rounded-xl border border-secondary/20 shadow-sm">
                <h4 className="font-semibold text-primary text-xl mb-3">Potential By-Products</h4>
                <ul className="list-disc list-inside text-lg space-y-2 text-dark-text">
                    {data.valorization.by_products.map(item => <li key={item}>{item}</li>)}
                </ul>
            </div>
          </div>
           <div className="md:col-span-2">
            <h3 className="text-2xl font-semibold mb-3 text-dark-text">Typical Residue Composition</h3>
             <div className="bg-secondary/10 p-5 rounded-xl border border-secondary/20 max-h-72 overflow-y-auto shadow-sm">
                <WasteComposition data={data.waste_composition || []} />
            </div>
           </div>
        </div>

    </div>
  );
};

export default AnalysisCard;