import React from 'react';

interface WasteCompositionProps {
  data: { component: string; percentage: number }[];
}

const WasteComposition: React.FC<WasteCompositionProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <p className="text-base text-gray-500">No composition data available.</p>;
    }
    return (
        <div className="space-y-4">
            {data.map(({ component, percentage }) => (
                <div key={component}>
                    <div className="flex justify-between items-center mb-1.5">
                        <span className="text-lg font-medium text-dark-text">{component}</span>
                        <span className="text-lg font-semibold text-primary">{percentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-primary/20 rounded-full h-3.5">
                        <div 
                            className="bg-primary h-3.5 rounded-full" 
                            style={{ width: `${percentage}%`, transition: 'width 0.5s ease-in-out' }}
                            role="progressbar"
                            aria-valuenow={percentage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${component} composition ${percentage}%`}
                        ></div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default WasteComposition;
