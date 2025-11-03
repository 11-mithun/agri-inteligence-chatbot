import React, { useState, useCallback, useRef } from 'react';
import { CropData } from '../types';

interface DataUploadModalProps {
    onClose: () => void;
    onSave: (data: CropData[]) => void;
    onRevert: () => void;
}

const DataUploadModal: React.FC<DataUploadModalProps> = ({ onClose, onSave, onRevert }) => {
    const [csvData, setCsvData] = useState('');
    const [error, setError] = useState<string | null>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    const normalizeHeader = (header: string) => header.trim().toLowerCase().replace(/[\s_]/g, '');

    const handleParseAndSave = () => {
        if (!csvData.trim()) {
            setError("Text area cannot be empty. Please paste your CSV data.");
            return;
        }

        const lines = csvData.trim().split('\n');
        if (lines.length < 2) {
            setError("CSV data must contain a header row and at least one data row.");
            return;
        }

        const headerLine = lines[0];
        
        const requiredHeaders = [
            'crop', 'year', 'season', 'state_name', 'area', 'production', 
            'annual_rainfall', 'fertilizer', 'pesticide', 'yield', 
            'market_access_score'
        ].map(normalizeHeader);

        const optionalHeaders = [
            'district_name', 'annual_rainfall_mm', 'mean_annual_temp', 'soil_type', 
            'infrastructure_score', 'credit_availability', 'mechanization_level'
        ].map(normalizeHeader);
        
        const allPossibleHeaders = [...requiredHeaders, ...optionalHeaders];

        const actualHeaders = headerLine.split(',').map(normalizeHeader);
        const missingHeaders = requiredHeaders.filter(h => !actualHeaders.includes(h));

        if (missingHeaders.length > 0) {
            setError(`Parsing failed. Missing required columns: ${missingHeaders.join(', ')}. Please check your CSV header.`);
            return;
        }
        
        const headerMap = actualHeaders.reduce((acc, header, index) => {
            acc[header] = index;
            return acc;
        }, {} as Record<string, number>);

        const camelCaseMap: { [key: string]: keyof CropData } = {
            crop: 'Crop', year: 'Year', season: 'Season', statename: 'State_Name', area: 'Area',
            production: 'Production', annualrainfall: 'Annual_Rainfall', fertilizer: 'Fertilizer',
            pesticide: 'Pesticide', yield: 'Yield', districtname: 'District_Name',
            annualrainfallmm: 'Annual_Rainfall_mm', meanannualtemp: 'Mean_Annual_Temp',
            soiltype: 'Soil_Type', infrastructurescore: 'Infrastructure_Score',
            marketaccessscore: 'Market_Access_Score', creditavailability: 'Credit_Availability',
            mechanizationlevel: 'Mechanization_Level'
        };

        try {
            const parsedData: CropData[] = lines.slice(1).map((line, i) => {
                if (!line.trim()) return null;
                
                const values = line.split(',');
                if (values.length !== actualHeaders.length) {
                    throw new Error(`Row ${i + 2}: Number of columns (${values.length}) does not match header count (${actualHeaders.length}).`);
                }

                const row: Partial<CropData> = {};
                for (const normalizedHeader of allPossibleHeaders) {
                    if (headerMap[normalizedHeader] === undefined) continue;

                    const camelCaseKey = camelCaseMap[normalizedHeader];
                    const index = headerMap[normalizedHeader];
                    const value = values[index]?.trim() || '';

                    const numberKeys: (keyof CropData)[] = [
                        'Year', 'Area', 'Production', 'Annual_Rainfall', 'Fertilizer', 'Pesticide',
                        'Yield', 'Annual_Rainfall_mm', 'Mean_Annual_Temp', 'Market_Access_Score', 'Credit_Availability'
                    ];

                    if (numberKeys.includes(camelCaseKey)) {
                        const numValue = parseFloat(value);
                        if (isNaN(numValue)) {
                            throw new Error(`Row ${i + 2}, Column '${normalizedHeader}': Invalid number format ('${value}').`);
                        }
                        (row as any)[camelCaseKey] = numValue;
                    } else {
                        (row as any)[camelCaseKey] = value || undefined;
                    }
                }
                return row as CropData;
            }).filter((row): row is CropData => row !== null);

            if(parsedData.length === 0) {
                setError("No data rows found after the header.");
                return;
            }

            setError(null);
            onSave(parsedData);
        } catch (e: any) {
            setError(`Error parsing data: ${e.message}`);
        }
    };
    
    const handleKeydown = useCallback((e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            onClose();
        }
    }, [onClose]);

    useState(() => {
        document.addEventListener('keydown', handleKeydown);
        return () => document.removeEventListener('keydown', handleKeydown);
    });

    return (
        <div 
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div 
                ref={modalRef}
                className="bg-white rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b border-border-color flex justify-between items-center">
                    <h2 className="text-xl font-bold text-primary">Manage Your Dataset</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    <div>
                       <p className="text-sm text-gray-600 mb-2">
                           Paste your data in CSV (Comma-Separated Values) format below. Ensure the first line is a header row with the required columns (case-insensitive, underscores/spaces ignored):
                       </p>
                       <div className="text-xs font-mono bg-background border border-border-color p-2 rounded text-gray-700 overflow-x-auto">
                           <strong>Required:</strong> Crop, Year, Season, State_Name, Area, Production, Annual_Rainfall, Fertilizer, Pesticide, Yield, Market_Access_Score <br/>
                           <strong>Optional:</strong> District_Name, Annual_Rainfall_mm, Mean_Annual_Temp, Soil_Type, Infrastructure_Score, Credit_Availability, Mechanization_Level
                       </div>
                    </div>
                    <textarea
                        value={csvData}
                        onChange={(e) => setCsvData(e.target.value)}
                        placeholder="e.g.&#10;Crop,Year,Season,State_Name,Area,Production,Annual_Rainfall,Fertilizer,Pesticide,Yield,Market_Access_Score&#10;Rice,2022,Kharif,Assam,607358,398311,2051.4,57802260,188280,0.65,3"
                        className="w-full h-64 font-mono text-sm p-2 border border-border-color rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow"
                    />
                    {error && <p className="text-red-600 bg-red-100 p-3 rounded-md text-sm">{error}</p>}
                </div>

                <div className="p-4 bg-gray-50 border-t border-border-color flex justify-between items-center">
                    <button
                        onClick={onRevert}
                        className="text-sm text-gray-600 hover:text-primary underline"
                    >
                        Revert to default mock data
                    </button>
                    <button
                        onClick={handleParseAndSave}
                        className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
                    >
                        Process & Use Data
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DataUploadModal;