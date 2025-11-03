import React, { useState, useEffect } from 'react';

const loadingSteps = [
    "Connecting to Agri-Intel servers...",
    "Fetching historical climate data...",
    "Analyzing crop performance metrics...",
    "Running predictive models...",
    "Generating waste composition...",
    "Calculating valorization potential...",
    "Compiling your analysis..."
];

const LoadingIndicator: React.FC = () => {
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const progressInterval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 95) {
                    clearInterval(progressInterval);
                    return 95;
                }
                return prev + Math.random() * 5;
            });
        }, 300);

        const stepInterval = setInterval(() => {
            setCurrentStep(prev => (prev + 1) % loadingSteps.length);
        }, 1500);

        return () => {
            clearInterval(progressInterval);
            clearInterval(stepInterval);
        };
    }, []);

    return (
        <div className="flex flex-col items-center space-y-4 p-4 text-center">
            <div className="w-full bg-secondary/20 rounded-full h-3.5">
                <div 
                    className="bg-secondary h-3.5 rounded-full transition-all duration-300 ease-linear" 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            <p className="text-lg font-medium text-dark-text animate-pulse">
                {loadingSteps[currentStep]}
            </p>
        </div>
    );
};

export default LoadingIndicator;
