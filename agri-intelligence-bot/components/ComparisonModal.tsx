import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getComparisonOptions, analyzeComparison, getComparisonNarrative } from '../services/agriIntelService';
import { AnalysisResult, ComparisonParams, CropData } from '../types';
import ComparisonChart from './ComparisonChart';
import Spinner from './Spinner';

interface ComparisonModalProps {
    onClose: () => void;
    dataSource: CropData[];
}

type Options = { crops: string[]; locations: string[]; years: number[]; seasons: string[] };

const ComparisonModal: React.FC<ComparisonModalProps> = ({ onClose, dataSource }) => {
    const [options, setOptions] = useState<Options>({ crops: [], locations: [], years: [], seasons: [] });
    const [selectedCrops, setSelectedCrops] = useState<string[]>([]);
    const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
    const [selectedYear, setSelectedYear] = useState<number | undefined>();
    const [selectedSeason, setSelectedSeason] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<AnalysisResult[] | null>(null);
    const [narrative, setNarrative] = useState<string | null>(null);
    const [isNarrativeLoading, setIsNarrativeLoading] = useState(false);
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchedOptions = getComparisonOptions(dataSource);
        setOptions(fetchedOptions);
        if (fetchedOptions.years.length > 0) {
            setSelectedYear(fetchedOptions.years[0]);
        }
        if (fetchedOptions.seasons.length > 0) {
            setSelectedSeason(fetchedOptions.seasons[0]);
        }
    }, [dataSource]);

    const handleCropToggle = (crop: string) => {
        setSelectedCrops(prev => prev.includes(crop) ? prev.filter(c => c !== crop) : [...prev, crop]);
    };

    const handleLocationToggle = (location: string) => {
        setSelectedLocations(prev => prev.includes(location) ? prev.filter(l => l !== location) : [...prev, location]);
    };

    const handleSubmit = async () => {
        if (!selectedYear || !selectedSeason || selectedCrops.length === 0 || selectedLocations.length === 0) {
            setError("Please select at least one crop, one location, a year, and a season.");
            return;
        }
        setError(null);
        setResults(null);
        setNarrative(null);
        setIsLoading(true);
        
        try {
            const params: ComparisonParams = {
                crops: selectedCrops,
                locations: selectedLocations,
                year: selectedYear,
                season: selectedSeason
            };
            const analysisResults = await analyzeComparison(params, dataSource);
            setResults(analysisResults);

            if (analysisResults && analysisResults.length > 1) {
                setIsNarrativeLoading(true);
                try {
                    const summary = await getComparisonNarrative(analysisResults);
                    setNarrative(summary);
                } catch (e) {
                    setNarrative("Failed to generate AI summary.");
                } finally {
                    setIsNarrativeLoading(false);
                }
            }

        } catch (e) {
            setError("An error occurred while fetching comparison data.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleKeydown = useCallback((e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            onClose();
        }
    }, [onClose]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeydown);
        return () => document.removeEventListener('keydown', handleKeydown);
    }, [handleKeydown]);

    return (
        <div 
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div 
                ref={modalRef}
                className="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b border-border-color flex justify-between items-center">
                    <h2 className="text-xl font-bold text-primary">Comparative Analysis</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* --- FORM --- */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="space-y-2 md:col-span-1">
                           <h3 className="font-semibold text-dark-text">Crops</h3>
                           <div className="h-40 overflow-y-auto border border-border-color rounded-md p-2 space-y-1 bg-background">
                               {options.crops.map(crop => (
                                   <label key={crop} className="flex items-center space-x-2 text-sm p-1 rounded hover:bg-green-100 cursor-pointer">
                                       <input type="checkbox" checked={selectedCrops.includes(crop)} onChange={() => handleCropToggle(crop)} className="rounded text-primary focus:ring-primary/50" />
                                       <span>{crop}</span>
                                   </label>
                               ))}
                           </div>
                        </div>
                         <div className="space-y-2 md:col-span-1">
                           <h3 className="font-semibold text-dark-text">Locations</h3>
                           <div className="h-40 overflow-y-auto border border-border-color rounded-md p-2 space-y-1 bg-background">
                               {options.locations.map(loc => (
                                   <label key={loc} className="flex items-center space-x-2 text-sm p-1 rounded hover:bg-green-100 cursor-pointer">
                                       <input type="checkbox" checked={selectedLocations.includes(loc)} onChange={() => handleLocationToggle(loc)} className="rounded text-primary focus:ring-primary/50" />
                                       <span>{loc}</span>
                                   </label>
                               ))}
                           </div>
                        </div>
                         <div className="space-y-2 md:col-span-1">
                           <h3 className="font-semibold text-dark-text">Year</h3>
                            <select value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="w-full border-border-color rounded-md shadow-sm focus:border-primary focus:ring-primary/50">
                                {options.years.map(year => <option key={year} value={year}>{year}</option>)}
                            </select>
                        </div>
                         <div className="space-y-2 md:col-span-1">
                           <h3 className="font-semibold text-dark-text">Season</h3>
                            <select value={selectedSeason} onChange={e => setSelectedSeason(e.target.value)} className="w-full border-border-color rounded-md shadow-sm focus:border-primary focus:ring-primary/50">
                                {options.seasons.map(season => (
                                  <option key={season} value={season}>{season}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    
                    {/* --- RESULTS --- */}
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center pt-10">
                            <Spinner />
                            <p className="mt-2 text-gray-600">Running comparative analysis...</p>
                        </div>
                    )}
                    {results && (
                        <div className="space-y-8 pt-4">
                             {isNarrativeLoading && 
                                <div className="flex items-center justify-center text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                                    <Spinner />
                                    <span className="ml-2">Generating AI summary...</span>
                                </div>
                             }
                            {narrative && (
                                <div className="bg-primary-light border-l-4 border-primary text-dark-text p-4 rounded-r-lg shadow">
                                    <h3 className="font-bold text-primary mb-2 flex items-center">
                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                        AI-Powered Summary
                                    </h3>
                                    <p className="text-sm whitespace-pre-wrap">{narrative}</p>
                                </div>
                            )}
                            <h2 className="text-xl font-bold text-center text-primary">Comparison Results</h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <ComparisonChart data={results} dataKey="yield" title="Yield" unit="tons/ha" color="#2c6e49" />
                                <ComparisonChart data={results} dataKey="waste" title="Estimated Waste" unit="kilotons" color="#ff8c42" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-dark-text mb-2">Detailed Data</h3>
                                <div className="overflow-x-auto border border-border-color rounded-lg">
                                    <table className="min-w-full divide-y divide-border-color">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Yield</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waste</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Efficiency</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Market Access</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-border-color text-sm">
                                            {results.map(res => (
                                                <tr key={`${res.params.Crop}-${res.params.State_Name}`}>
                                                    <td className="px-4 py-2 whitespace-nowrap font-medium">{res.params.Crop}</td>
                                                    <td className="px-4 py-2 whitespace-nowrap">{res.params.State_Name}</td>
                                                    <td className="px-4 py-2 whitespace-nowrap">{res.yield}</td>
                                                    <td className="px-4 py-2 whitespace-nowrap">{res.waste}</td>
                                                    <td className="px-4 py-2 whitespace-nowrap">{res.efficiency_score}%</td>
                                                    <td className="px-4 py-2 whitespace-nowrap">{res.market_access_score}/10</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-gray-50 border-t border-border-color text-right">
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                        {isLoading ? 'Analyzing...' : 'Run Comparison'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ComparisonModal;