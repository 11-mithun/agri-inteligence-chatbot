
import React from 'react';
import { AnalysisParams } from '../types';

interface SuggestionChipsProps {
  params: AnalysisParams;
  onSend: (text: string) => void;
}

const SuggestionChips: React.FC<SuggestionChipsProps> = ({ params, onSend }) => {
    
    const generatedSuggestions = [];

    // Suggest a forecast for the next year
    generatedSuggestions.push({
      id: 'next-year',
      query: `Forecast for ${params.Year + 1}`,
      label: `Forecast for ${params.Year + 1}`,
      icon: '📈',
    });

    // Suggest a drought scenario if not already in one
    if (params.rainfallAnomaly !== 0.8) {
      generatedSuggestions.push({
        id: 'drought',
        query: `What if there's a drought?`,
        label: `Simulate a drought`,
        icon: '💧',
      });
    }

    // Suggest comparing with an alternate major crop
    const alternateCrop = params.Crop.toLowerCase().includes('wheat') ? 'Rice' : 'Wheat';
    generatedSuggestions.push({
        id: 'compare-crop',
        query: `How does ${alternateCrop} compare?`,
        label: `Compare with ${alternateCrop}`,
        icon: '🌾',
    });

  return (
    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 mt-4">
      {generatedSuggestions.map(({id, query, label, icon}) => (
        <button
          key={id}
          onClick={() => onSend(query)}
          className="bg-primary/10 text-primary hover:bg-primary/20 text-sm font-semibold py-1.5 px-3 rounded-full transition-colors duration-200 flex items-center gap-2"
        >
          <span>{icon}</span>
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};
export default SuggestionChips;
