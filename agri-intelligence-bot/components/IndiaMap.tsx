import React from 'react';
import { AnalysisResult } from '../types';

const STATE_PATHS: { [key: string]: { path: string, name: string } } = {
    'IN-AP': { path: "m80.3 17.1l-1.3-0.3-2.6 1.4-1.3 1.9-0.3 2.1 1.1 1.5 1.7 0.2 0.8-1.7 1.2-0.8 1-2.1-0.3-2.2z", name: "Andhra Pradesh" },
    'IN-AR': { path: "m95.7 28.1l-1.5-0.1-2.2-1.3-1.6-1-1.3-1.8-1.5-0.3-1.4 1-1.2 1.9 0.4 1.8 1.4 1.1 2.8 0.6 2.6 1.3 1.3 0.2 1.2-2.4z", name: "Arunachal Pradesh" },
    'IN-AS': { path: "m93.5 26.5l-2.1-0.2-2.1-1.2-1-1.6-1.7-0.4-1.2 0.8-0.8 1.9 0.1 1.7 1.1 1 2.3 0.6 2.7 1.1 1.5 0.3 1.1-2.6-0.8-1.2z", name: "Assam" },
    'IN-BR': { path: "m86.2 25.9l-1.8-0.2-2.3 0.8-1.3 1.9-0.4 2.1 0.8 1.4 2.1 0.5 2.7-0.8 1.5-1.9 0.1-2.3-1.4-1.7z", name: "Bihar" },
    'IN-CT': { path: "m82.1 21.9l-1.1-0.1-1.9 1-1.2 2.1-0.2 2.3 0.9 1.7 1.8 0.6 2.5-0.5 1.5-1.8 0.1-2.5-1.3-2.8-1.1-0.9z", name: "Chhattisgarh" },
    'IN-GA': { path: "m74 15.6l-0.1 0.6 0.4 0.5 0.6 0.1 0.5-0.2 0.1-0.5-0.3-0.4-0.6-0.1z", name: "Goa" },
    'IN-GJ': { path: "m71.2 22.8l-1.6-0.3-2.3 0.5-1.5 1.8-0.3 2.4 0.7 1.9 1.9 0.8 2.8-0.1 1.8-1.5 0.3-2.7-1.8-3.6z", name: "Gujarat" },
    'IN-HR': { path: "m76.5 29.5l-1.2-0.1-1.3 0.8-0.5 1.5 0.3 1.3 1.1 0.6 1.7-0.2 1-1.3 0.2-1.6-1.3-1.2z", name: "Haryana" },
    'IN-HP': { path: "m77.5 32.1l-1-0.1-1.5 0.7-0.7 1.6 0.1 1.5 0.9 0.9 1.8 0.1 1.4-0.9 0.6-1.8-0.2-1.7-1.4-1.2z", name: "Himachal Pradesh" },
    'IN-JH': { path: "m85.7 23.9l-1.5-0.1-2.1 0.9-1.1 2-0.1 2.2 0.8 1.6 1.9 0.6 2.6-0.6 1.4-1.9 0-2.4-1.9-3.1z", name: "Jharkhand" },
    'IN-KA': { path: "m76.3 15.3l-1.5-0.2-2.1 0.7-1.3 2-0.1 2.3 0.8 1.8 1.9 0.7 2.6-0.4 1.6-1.8 0.1-2.6-1.9-3.3z", name: "Karnataka" },
    'IN-KL': { path: "m76.5 10.8l-0.9-0.1-0.9 0.5-0.5 1.1-0.1 1.5 0.4 1.1 0.9 0.5 1.1-0.1 0.8-0.8 0.1-1.3-0.5-1.1-1.2-0.8z", name: "Kerala" },
    'IN-MH': { path: "m76.3 19.3l-2.1-0.3-2.8 0.8-1.7 2.2-0.3 2.7 1 2.1 2.3 1 3.2-0.1 2.2-1.8 0.5-3-2-4.6z", name: "Maharashtra" },
    'IN-MP': { path: "m78.3 23.6l-2.3-0.2-3.1 1-2 2.5-0.2 3 1.2 2.4 2.7 1.2 3.5-0.1 2.5-2.1 0.4-3.3-2.7-5.4z", name: "Madhya Pradesh" },
    'IN-OR': { path: "m84.3 20.3l-1.8-0.2-2.5 0.9-1.5 2.1-0.3 2.4 0.9 1.9 2.1 0.8 2.9-0.4 1.8-1.9 0.1-2.8-1.6-4z", name: "Odisha" },
    'IN-PB': { path: "m75.3 30.6l-1.1-0.1-1.4 0.7-0.6 1.5 0.2 1.4 1 0.7 1.7-0.1 1.2-1.2 0.1-1.6-1.1-1.3z", name: "Punjab" },
    'IN-RJ': { path: "m73.8 26.8l-2-0.2-2.9 0.9-1.9 2.4-0.1 3 1.1 2.5 2.5 1.3 3.4 0 2.4-2 0.3-3.2-2.8-5.7z", name: "Rajasthan" },
    'IN-TN': { path: "m78.3 11.2l-1.2-0.1-1.5 0.7-0.8 1.6-0.1 1.9 0.6 1.4 1.3 0.7 1.8-0.1 1.2-1.2 0.1-1.8-0.8-1.6-1.6-1.4z", name: "Tamil Nadu" },
    'IN-TG': { path: "m79.3 17.8l-1-0.1-1.6 0.6-0.9 1.7-0.1 1.8 0.7 1.3 1.4 0.6 1.9-0.2 1.3-1.3 0.1-1.7-0.9-1.6-1.7-1.4z", name: "Telangana" },
    'IN-UP': { path: "m80.8 27.1l-2.1-0.2-2.9 0.9-1.8 2.3-0.1 2.9 1.1 2.3 2.6 1.2 3.3 0 2.3-2 0.3-3.1-2.7-5.3z", name: "Uttar Pradesh" },
    'IN-UT': { path: "m79.1 30.1l-0.9-0.1-1.2 0.6-0.5 1.3 0.1 1.2 0.8 0.8 1.5 0.1 1.1-0.8 0.4-1.4-0.1-1.3-1.2-1.1z", name: "Uttarakhand" },
    'IN-WB': { path: "m88.1 24.5l-1.6-0.2-2.3 0.8-1.3 2-0.2 2.5 0.8 1.8 2 0.7 2.8-0.5 1.7-1.9 0-2.7-1.9-3.5z", name: "West Bengal" },
    'IN-ML': { path: "m91.5 25.5l-0.9 0.6 -0.7 1.3 0.3 1 1.1 0.5 1.3 -0.2 0.6 -1.2 -0.1 -1.3 -1.6 -1.2z", name: "Meghalaya" },
    'IN-MZ': { path: "m92.8 23.5l-0.5 1.5 0.5 1.5 1 0.8 1.2 -0.5 0.5 -1.5 -0.5 -1.5 -1 -0.8 -1.2 0.5z", name: "Mizoram" },
    'IN-NL': { path: "m94.5 26.1l-0.8 1 1 0.8 1.2 -0.5 0.5 -1.5 -0.5 -1.5 -1 -0.8 -0.4 1.5z", name: "Nagaland" },
    'IN-SK': { path: "m88.5 27.5l-0.3 0.7 0.5 0.6 0.7 0 0.4 -0.5 -0.1 -0.7 -0.6 -0.4 -0.6 0.3z", name: "Sikkim" },
    'IN-TR': { path: "m91.8 23.8l-0.2 1 0.6 0.9 0.9 0.2 0.7 -0.6 -0.1 -1 -0.8 -0.7 -0.9 0.2z", name: "Tripura" }
};

const STATE_NAME_TO_CODE: { [key: string]: string } = {
    'Andhra Pradesh': 'IN-AP', 'Arunachal Pradesh': 'IN-AR', 'Assam': 'IN-AS',
    'Bihar': 'IN-BR', 'Chhattisgarh': 'IN-CT', 'Goa': 'IN-GA', 'Gujarat': 'IN-GJ',
    'Haryana': 'IN-HR', 'Himachal Pradesh': 'IN-HP', 'Jharkhand': 'IN-JH',
    'Karnataka': 'IN-KA', 'Kerala': 'IN-KL', 'Madhya Pradesh': 'IN-MP',
    'Maharashtra': 'IN-MH', 'Meghalaya': 'IN-ML', 'Mizoram': 'IN-MZ',
    'Nagaland': 'IN-NL', 'Odisha': 'IN-OR', 'Punjab': 'IN-PB',
    'Rajasthan': 'IN-RJ', 'Sikkim': 'IN-SK', 'Tamil Nadu': 'IN-TN', 'Telangana': 'IN-TG',
    'Tripura': 'IN-TR', 'Uttar Pradesh': 'IN-UP', 'Uttarakhand': 'IN-UT', 'West Bengal': 'IN-WB'
};

const getColor = (value: number, min: number, max: number) => {
    if (max === min) return '#1a7469'; // Single value, use primary color
    const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
    const hue = (1 - ratio) * 120; // Green (120) to Red (0) range
    return `hsl(${hue}, 80%, 45%)`;
};

const IndiaMap: React.FC<{ analysis: AnalysisResult }> = ({ analysis }) => {
    const { yield_value, params } = analysis;
    const { State_Name } = params;
    const stateCode = STATE_NAME_TO_CODE[State_Name];
    
    // For now, we only highlight the selected state. 
    // A more advanced version could show data for all states.
    const minValue = 0; // Assume 0 is the floor for yield
    const maxValue = Math.max(5, yield_value * 1.5); // Set a reasonable max for color scale

    return (
        <svg viewBox="68 8 32 32" className="w-full h-full">
            <g>
                {Object.entries(STATE_PATHS).map(([code, { path, name }]) => {
                    const isSelected = code === stateCode;
                    const color = isSelected ? getColor(yield_value, minValue, maxValue) : '#E0E0E0';
                    return (
                        <path
                            key={code}
                            d={path}
                            stroke="#FFFFFF"
                            strokeWidth="0.1"
                            fill={color}
                            className={`transition-all duration-300 ${isSelected ? 'opacity-100' : 'opacity-70 hover:opacity-90'}`}
                        >
                            <title>{`${name}: ${isSelected ? `${yield_value.toFixed(2)} tons/ha` : 'No data selected'}`}</title>
                        </path>
                    );
                })}
            </g>
        </svg>
    );
};

export default IndiaMap;