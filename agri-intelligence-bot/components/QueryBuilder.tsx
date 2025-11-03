import React from 'react';
import { AnalysisParams } from '../types';

interface YearOption {
  value: number;
  label: string;
}

interface QueryBuilderProps {
  params: AnalysisParams;
  options: {
    crops: string[];
    locations: string[];
    seasons: string[];
    years: YearOption[];
    soilTypes: string[];
  };
  setParams: {
    setCrop: (value: string) => void;
    setLocation: (value: string) => void;
    setSeason: (value: string) => void;
    setYear: (value: string) => void;
    setSoilType: (value: string) => void;
    setRainfallAnomaly: (value: string) => void;
  };
  onSubmit: (params: AnalysisParams) => void;
}

const SelectInput: React.FC<{
  label: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: {value: string | number, label: string}[];
  disabled: boolean;
  tooltip: string;
}> = ({ label, value, onChange, options, disabled, tooltip }) => (
  <div className="flex-1 min-w-[140px]" title={tooltip}>
    <label htmlFor={label} className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
    <select
      id={label}
      value={value}
      onChange={onChange}
      className="w-full border-slate-300 rounded-lg shadow-sm text-base py-2 px-3 focus:border-primary focus:ring-2 focus:ring-primary/50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200 hover:border-primary"
      disabled={disabled}
    >
      {options.length === 0 ? <option>...</option> : options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
  </div>
);

const QueryBuilder: React.FC<QueryBuilderProps> = ({ params, options, setParams, onSubmit }) => {
  const { Crop, State_Name, Season, Year, Soil_Type, rainfallAnomaly } = params;
  const { setCrop, setLocation, setSeason, setYear, setSoilType, setRainfallAnomaly } = setParams;
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(params);
  };
  
  const isReady =
    (options.crops.length > 0 ? !!Crop : true) &&
    (options.locations.length > 0 ? !!State_Name : true) &&
    (options.seasons.length > 0 ? !!Season : true) &&
    (options.years.length > 0 ? !!Year : true);

  const rainfallOptions = [
    { value: 0.8, label: "Drought (-20%)" },
    { value: 1.0, label: "Normal" },
    { value: 1.2, label: "Excessive (+20%)" },
  ];

  return (
    <div className="p-4 bg-white/70 border-b border-white/50 shadow-md">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
        <SelectInput
          label="Crop"
          value={Crop}
          onChange={(e) => setCrop(e.target.value)}
          options={options.crops.map(c => ({ value: c, label: c }))}
          disabled={options.crops.length === 0}
          tooltip="Select the agricultural crop you want to analyze."
        />
        <SelectInput
          label="Location"
          value={State_Name}
          onChange={(e) => setLocation(e.target.value)}
          options={options.locations.map(l => ({ value: l, label: l }))}
          disabled={!Crop}
          tooltip="Choose the state/region for the analysis. This filter depends on the selected crop."
        />
        <SelectInput
          label="Season"
          value={Season}
          onChange={(e) => setSeason(e.target.value)}
          options={options.seasons.map(s => ({ value: s, label: s }))}
          disabled={!State_Name}
          tooltip="Select the agricultural season (e.g., Kharif, Rabi). This filter depends on the selected crop and location."
        />
        <SelectInput
          label="Year"
          value={Year}
          onChange={(e) => setYear(e.target.value)}
          options={options.years.map(y => ({ value: y.value, label: y.label }))}
          disabled={!Season}
          tooltip="Choose a historical year for analysis or a future year for forecasting. This filter depends on prior selections."
        />
        <SelectInput
          label="Soil Type"
          value={Soil_Type || ''}
          onChange={(e) => setSoilType(e.target.value)}
          options={[{value: '', label: 'Any'}, ...options.soilTypes.map(s => ({ value: s, label: s }))]}
          disabled={!Year}
          tooltip="Select the soil type. This is an optional filter that depends on the year selected."
        />
         <SelectInput
          label="Rainfall Scenario"
          value={rainfallAnomaly || 1.0}
          onChange={(e) => setRainfallAnomaly(e.target.value)}
          options={rainfallOptions}
          disabled={!Year}
          tooltip="Simulate different weather scenarios by adjusting the expected rainfall."
        />
        <button
          type="submit"
          disabled={!isReady}
          title={isReady ? "Run the analysis or forecast with the current filter settings." : "Please complete all required filter selections to enable analysis."}
          className="bg-primary text-white font-bold py-2 px-6 rounded-lg h-11 text-lg flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform glow-on-hover"
        >
          Analyze
        </button>
      </form>
    </div>
  );
};

export default QueryBuilder;