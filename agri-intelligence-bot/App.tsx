import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatContainer from './components/ChatContainer';
import { Message, AnalysisResult, CropData, AnalysisParams, PredictionParams } from './types';
import { analyzeQuery, predictFutureWaste, getCustomData, saveCustomData, deleteCustomData } from './services/agriIntelService';
import ComparisonModal from './components/ComparisonModal';
import DataUploadModal from './components/DataUploadModal';
import { MOCK_CROP_DATA } from './constants';
import QueryBuilder from './components/QueryBuilder';
import VisualizationsPanel from './components/VisualizationsPanel';

interface YearOption {
  value: number;
  label: string;
  isPrediction: boolean;
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'initial',
      sender: 'bot',
      content: 'Hello! I am the Agri-Intelligence Bot. I can now handle follow-up questions, so after an analysis, feel free to ask things like "What about next year?" or "and for Wheat?". Or, use the filters above to start a new query.'
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisResult | null>(null);
  const [conversationContext, setConversationContext] = useState<Partial<AnalysisParams> | null>(null);
  
  const [customData, setCustomData] = useState<CropData[] | null>(null);

  useEffect(() => {
    getCustomData()
        .then(data => {
            if (data) {
                setCustomData(data);
            }
        })
        .catch(error => {
            console.error("Failed to load custom data from DB", error);
            setMessages(prev => [...prev, {
                id: `bot-dberror-load-${Date.now()}`,
                sender: 'bot',
                content: "I couldn't load your previously saved custom dataset due to a storage error. Reverting to default data for this session."
            }]);
        });
  }, []);

  // Query Builder State
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | ''>('');
  const [selectedSoilType, setSelectedSoilType] = useState('');
  const [rainfallAnomaly, setRainfallAnomaly] = useState(1.0);


  const activeData = useMemo(() => customData || MOCK_CROP_DATA, [customData]);

  // --- Memos for available options ---
  const availableCrops = useMemo(() => {
    return [...new Set(activeData.map(d => d.Crop))].sort();
  }, [activeData]);

  const availableLocations = useMemo(() => {
    if (!selectedCrop) return [];
    return [...new Set(
        activeData
            .filter(d => d.Crop === selectedCrop)
            .map(d => d.State_Name)
    )].sort();
  }, [activeData, selectedCrop]);

  const availableSeasons = useMemo(() => {
    if (!selectedCrop || !selectedLocation) return [];
    return [...new Set(
        activeData
            .filter(d => d.Crop === selectedCrop && d.State_Name === selectedLocation)
            .map(d => d.Season.trim())
    )].sort();
  }, [activeData, selectedCrop, selectedLocation]);
  
  const availableSoilTypes = useMemo(() => {
    if (!selectedCrop || !selectedLocation || !selectedSeason) return [];
    
    const soilTypes = [...new Set(
        activeData
            .filter(d => 
                d.Crop === selectedCrop && 
                d.State_Name === selectedLocation &&
                d.Season.trim() === selectedSeason &&
                d.Soil_Type
            )
            .map(d => d.Soil_Type!)
    )].sort();
    return soilTypes;
  }, [activeData, selectedCrop, selectedLocation, selectedSeason]);

  const availableYears = useMemo<YearOption[]>(() => {
    if (!selectedCrop || !selectedLocation || !selectedSeason) return [];

    const historicalData = activeData.filter(d =>
      d.Crop === selectedCrop &&
      d.State_Name === selectedLocation &&
      d.Season.trim() === selectedSeason
    );
    
    const historicalYears = Array.from(new Set<number>(historicalData.map(d => d.Year))).sort((a, b) => b - a);
    const yearOptions: YearOption[] = historicalYears.map(y => ({ value: y, label: y.toString(), isPrediction: false }));
    
    if (historicalYears.length >= 2) {
      const lastHistoricalYear = Math.max(...historicalYears);
      const predictionYears: YearOption[] = [];
      const forecastEndYear = 2027; 
      for (let targetYear = lastHistoricalYear + 1; targetYear <= forecastEndYear; targetYear++) {
        predictionYears.push({ value: targetYear, label: `${targetYear} (Forecast)`, isPrediction: true });
      }
      return [...yearOptions, ...predictionYears];
    }
    
    return yearOptions;

  }, [activeData, selectedCrop, selectedLocation, selectedSeason]);

  // --- Handlers for user selections, including downstream state resets ---
  const handleSetCrop = (crop: string) => {
    setSelectedCrop(crop);
    setSelectedLocation('');
    setSelectedSeason('');
    setSelectedYear('');
    setSelectedSoilType('');
  };

  const handleSetLocation = (location: string) => {
    setSelectedLocation(location);
    setSelectedSeason('');
    setSelectedYear('');
    setSelectedSoilType('');
  };
  
  const handleSetSeason = (season: string) => {
    setSelectedSeason(season);
    setSelectedYear('');
    setSelectedSoilType('');
  };

  const handleSetYear = (year: string) => {
    setSelectedYear(year ? parseInt(year, 10) : '');
  };

  // --- Effects for auto-selection cascade ---
  useEffect(() => {
    if (selectedCrop && availableLocations.length > 0 && !availableLocations.includes(selectedLocation)) {
      setSelectedLocation(availableLocations[0]);
    }
  }, [selectedCrop, selectedLocation, availableLocations]);

  useEffect(() => {
    if (selectedLocation && availableSeasons.length > 0 && !availableSeasons.includes(selectedSeason)) {
        setSelectedSeason(availableSeasons[0]);
    }
  }, [selectedLocation, selectedSeason, availableSeasons]);

  useEffect(() => {
      if (selectedSeason && availableYears.length > 0 && !availableYears.some(y => y.value === selectedYear)) {
          setSelectedYear(availableYears[0].value);
      }
  }, [selectedSeason, selectedYear, availableYears]);
  
  useEffect(() => {
      if (selectedSeason && availableSoilTypes.length > 0 && !availableSoilTypes.includes(selectedSoilType)) {
          setSelectedSoilType(availableSoilTypes[0]);
      } else if (selectedSeason && availableSoilTypes.length === 0) {
          setSelectedSoilType('');
      }
  }, [selectedSeason, selectedSoilType, availableSoilTypes]);


  const processAnalysisRequest = useCallback(async (analysisFunction: Promise<AnalysisResult>) => {
    setIsProcessing(true);
    const loadingMessage: Message = { id: `bot-loading-${Date.now()}`, sender: 'bot', content: { type: 'loading' } };
    setMessages(prev => [...prev, loadingMessage]);

    try {
        const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("The analysis took too long to load (more than 2 minutes). Please try again.")), 120000)
        );

        const analysis: AnalysisResult = await Promise.race([
            analysisFunction,
            timeoutPromise
        ]);
        
        setLastAnalysis(analysis);
        setConversationContext(analysis.params);
        const botResponse: Message = {
            id: `bot-response-${Date.now()}`,
            sender: 'bot',
            content: { type: 'analysis', data: analysis }
        };
        setMessages(prev => [...prev.slice(0, -1), botResponse]);
    } catch (error) {
        console.error("Analysis failed:", error);
        const errorMessageContent = error instanceof Error ? error.message : `I encountered an error. Please try again.`;
        const errorMessage: Message = { id: `bot-error-${Date.now()}`, sender: 'bot', content: errorMessageContent };
        setMessages(prev => [...prev.slice(0, -1), errorMessage]);
    } finally {
        setIsProcessing(false);
    }
  }, []);

  const handleAnalysis = useCallback(async (params: Omit<AnalysisParams, 'Year'> & { Year: number }) => {
    setConversationContext(null); // Clear context for new queries from the builder
    const { Crop, State_Name, Season, Year, Soil_Type, rainfallAnomaly } = params;
    
    const yearOption = availableYears.find(y => y.value === Year);
    const isPrediction = yearOption ? yearOption.isPrediction : Year > new Date().getFullYear();

    if (isPrediction) {
      const predictionParams: PredictionParams = {
        Crop, State_Name, Season, Soil_Type, rainfallAnomaly,
        targetYear: Year,
      };
      await processAnalysisRequest(predictFutureWaste(predictionParams, activeData));
    } else {
      let query = `Analyze ${Crop} in ${State_Name} for the ${Season} season in ${Year}`;
      if (Soil_Type) query += ` with ${Soil_Type} soil`;
      await processAnalysisRequest(analyzeQuery(query, activeData, rainfallAnomaly));
    }
  }, [activeData, availableYears, processAnalysisRequest]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isProcessing) return;

    const userMessage: Message = { id: `user-${Date.now()}`, sender: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    await processAnalysisRequest(analyzeQuery(text, activeData, 1.0, conversationContext));
  }, [isProcessing, activeData, processAnalysisRequest, conversationContext]);

  const handleDataSave = async (newData: CropData[]) => {
    try {
        await saveCustomData(newData);
        setCustomData(newData);
        setMessages(prev => [...prev, {
          id: `bot-data-confirm-${Date.now()}`,
          sender: 'bot',
          content: `Your dataset has been successfully loaded. This custom dataset will now be used for all analyses in this session.`
        }]);
        setIsDataModalOpen(false);

    } catch (error) {
        console.error("Failed to save data:", error);
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
        setMessages(prev => [...prev, {
          id: `bot-data-error-${Date.now()}`,
          sender: 'bot',
          content: `There was an error: ${errorMessage}`
        }]);
    }
  };
  
  const handleRevertToDefault = async () => {
    try {
        await deleteCustomData();
        setCustomData(null);
        setIsDataModalOpen(false);
        setMessages(prev => [...prev, {
            id: `bot-data-revert-${Date.now()}`,
            sender: 'bot',
            content: `I have reverted to the default mock dataset for all analyses.`
        }]);
    } catch(error) {
        console.error("Failed to revert data in DB", error);
        setCustomData(null);
        setIsDataModalOpen(false);
        setMessages(prev => [...prev, {
            id: `bot-data-revert-error-${Date.now()}`,
            sender: 'bot',
            content: `There was an error clearing your custom dataset from storage, but I've reverted to the default for this session.`
        }]);
    }
  };
  
  const handleExampleClick = async (query: string) => {
    if(customData) {
      await handleRevertToDefault();
    }
    handleSetCrop(''); 
    setTimeout(() => handleSendMessage(query), 100);
  }
  
  const handleResetChat = () => {
    setMessages([
        {
          id: 'initial',
          sender: 'bot',
          content: 'Hello! I am the Agri-Intelligence Bot. I can now handle follow-up questions, so after an analysis, feel free to ask things like "What about next year?" or "and for Wheat?". Or, use the filters above to start a new query.'
        }
    ]);
    setLastAnalysis(null);
    setConversationContext(null);
    handleSetCrop('');
  };


  return (
    <div className="flex h-screen text-dark-text p-4 gap-4">
      <Sidebar 
        onExampleClick={handleExampleClick} 
        onCompareClick={() => setIsCompareModalOpen(true)}
        onDataUploadClick={() => setIsDataModalOpen(true)}
        isCustomDataActive={customData !== null}
        onResetChat={handleResetChat}
      />
      <main className="flex-1 flex h-full overflow-hidden rounded-2xl shadow-2xl glass-effect">
        <div className="flex-1 flex flex-col h-full w-2/3 min-h-0">
            <QueryBuilder
              params={{
                Crop: selectedCrop,
                State_Name: selectedLocation,
                Season: selectedSeason,
                Year: Number(selectedYear),
                Soil_Type: selectedSoilType,
                rainfallAnomaly: rainfallAnomaly,
              }}
              options={{
                crops: availableCrops,
                locations: availableLocations,
                seasons: availableSeasons,
                years: availableYears,
                soilTypes: availableSoilTypes
              }}
              setParams={{
                setCrop: handleSetCrop,
                setLocation: handleSetLocation,
                setSeason: handleSetSeason,
                setYear: handleSetYear,
                setSoilType: setSelectedSoilType,
                setRainfallAnomaly: (v) => setRainfallAnomaly(parseFloat(v))
              }}
              onSubmit={handleAnalysis}
            />
            <ChatContainer messages={messages} isProcessing={isProcessing} onSendMessage={handleSendMessage} activeData={activeData} />
        </div>
        <VisualizationsPanel
            lastAnalysis={lastAnalysis}
            activeData={activeData}
        />
      </main>
      {isCompareModalOpen && <ComparisonModal onClose={() => setIsCompareModalOpen(false)} dataSource={activeData} />}
      {isDataModalOpen && <DataUploadModal onClose={() => setIsDataModalOpen(false)} onSave={handleDataSave} onRevert={handleRevertToDefault} />}
    </div>
  );
};

export default App;
