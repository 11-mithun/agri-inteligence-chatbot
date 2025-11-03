import React from 'react';
import { AnalysisResult, CropData } from '../types';
import HistoricalTrendChart from './HistoricalTrendChart';

interface VisualizationsPanelProps {
    lastAnalysis: AnalysisResult | null;
    activeData: CropData[];
}

const VisualizationsPanel: React.FC<VisualizationsPanelProps> = ({ lastAnalysis, activeData }) => {
    return (
        <aside className="w-1/3 bg-transparent border-l border-white/50 p-6 overflow-y-auto hidden lg:flex flex-col space-y-6">
            {lastAnalysis ? (
                <>
                    <div className="flex-1 flex flex-col min-h-0">
                        <h2 className="text-2xl font-bold text-primary mb-4">Historical Trends: {lastAnalysis.params.Crop} in {lastAnalysis.params.State_Name}</h2>
                         <div className="flex-1 bg-white/80 rounded-xl p-4 border border-border-color shadow-xl">
                           <HistoricalTrendChart analysis={lastAnalysis} allData={activeData} />
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-dark-text/70">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-secondary/50 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-2xl font-semibold">Your Visual Dashboard</h3>
                    <p className="text-lg max-w-sm mt-2">
                        Run an analysis using the filters to see interactive charts appear here.
                    </p>
                </div>
            )}
        </aside>
    );
};

export default VisualizationsPanel;
