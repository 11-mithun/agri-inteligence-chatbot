import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ComparisonParams, CropData, PredictionParams, AnalysisParams, ValorizationData, ShapData } from '../types';
import { FEATURE_NAMES, SEASON_NAMES } from '../constants';

// --- Gemini AI Service ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

interface AiAnalysisResult {
    residueRatio: number;
    valorization: ValorizationData;
    wasteComposition: { component: string; percentage: number }[];
    wasteNarrative: string;
    valorizationScore: number;
}

const aiAnalysisCache = new Map<string, AiAnalysisResult>();

const getAiAnalysis = async (crop: string, shapData: ShapData[], yieldValue: number, marketAccess: number): Promise<AiAnalysisResult> => {
    const cacheKey = `${crop}-${yieldValue.toFixed(1)}-${marketAccess.toFixed(1)}`;
    if (aiAnalysisCache.has(cacheKey)) {
        return aiAnalysisCache.get(cacheKey)!;
    }

    try {
        const prompt = `
            Given the following agricultural data for "${crop}":
            - Yield: ${yieldValue.toFixed(2)} tons/ha
            - Market Access Score: ${marketAccess.toFixed(1)}/10
            - Key Yield Influencers: ${JSON.stringify(shapData)}

            Provide a concise JSON analysis with these exact keys:
            1. "residueRatio": A float for the typical residue-to-product ratio (e.g., 1.2).
            2. "valorization": An object with two arrays of strings: "by_products" and "industrial_uses".
            3. "wasteComposition": An array of objects, each with "component" (string) and "percentage" (number).
            4. "wasteNarrative": A brief explanation (under 40 words) of waste generation drivers, based on the yield influencers.
            5. "valorizationScore": An integer (0-100) for "Waste Valorization Potential".
        `;

        const response = await ai.models.generateContent({
           model: "gemini-2.5-flash",
           contents: prompt,
           config: {
             responseMimeType: "application/json",
             responseSchema: {
                type: Type.OBJECT,
                properties: {
                    residueRatio: {
                      type: Type.NUMBER,
                      description: 'A single number for the residue-to-product ratio.',
                    },
                    valorization: {
                      type: Type.OBJECT,
                      properties: {
                        by_products: { type: Type.ARRAY, items: { type: Type.STRING } },
                        industrial_uses: { type: Type.ARRAY, items: { type: Type.STRING } }
                      },
                      required: ['by_products', 'industrial_uses']
                    },
                    wasteComposition: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                component: { type: Type.STRING },
                                percentage: { type: Type.NUMBER }
                            },
                            required: ['component', 'percentage']
                        }
                    },
                    wasteNarrative: { type: Type.STRING, description: 'A brief explanation of waste generation drivers.' },
                    valorizationScore: { type: Type.NUMBER, description: 'An integer score for valorization potential.' }
                },
                required: ['residueRatio', 'valorization', 'wasteComposition', 'wasteNarrative', 'valorizationScore']
             }
           }
        });

        const result = JSON.parse(response.text) as AiAnalysisResult;
        if (typeof result.residueRatio !== 'number' || !result.valorization || !result.wasteNarrative) {
            throw new Error("AI response is missing required fields.");
        }
        aiAnalysisCache.set(cacheKey, result);
        return result;

    } catch (error) {
        console.error(`Gemini API call failed for AI analysis of "${crop}":`, error);
        return {
            residueRatio: 1.0,
            valorization: { by_products: ["Organic Biomass"], industrial_uses: ["Composting"] },
            wasteComposition: [{ component: 'Undifferentiated Biomass', percentage: 100}],
            wasteNarrative: "Could not generate an AI explanation due to a service error.",
            valorizationScore: 75
        };
    }
};

const mapMonthToSeason = (text: string): string | null => {
    const lowerText = text.toLowerCase();
    const months: { [key: string]: string } = {
        'jan': 'Rabi', 'feb': 'Rabi', 'mar': 'Rabi', 'apr': 'Rabi',
        'may': 'Zaid',
        'jun': 'Kharif', 'jul': 'Kharif', 'aug': 'Kharif', 'sep': 'Kharif', 'oct': 'Kharif',
        'nov': 'Rabi', 'dec': 'Rabi',
    };
    for (const month of Object.keys(months)) {
        if (lowerText.includes(month)) {
            if (months[month] === 'Zaid' && SEASON_NAMES.includes('summer')) {
                return 'Summer';
            }
            return months[month];
        }
    }
    return null;
}

const parseQuery = (text: string, dataSource: CropData[], context?: Partial<AnalysisParams> | null): Partial<AnalysisParams> => {
  const lowerText = text.toLowerCase();
  
  const crops = [...new Set(dataSource.map(d => d.Crop.toLowerCase()))];
  const locations = [...new Set(dataSource.map(d => d.State_Name.toLowerCase()))].sort((a,b) => b.length - a.length);
  const soilTypes = [...new Set(dataSource.map(d => d.Soil_Type).filter((s): s is string => !!s).map(s => s.toLowerCase()))];
  
  let foundCrop: string | null = null;
  for (const crop of crops) {
    if (lowerText.includes(crop)) {
      foundCrop = dataSource.find(d => d.Crop.toLowerCase() === crop)!.Crop;
      break;
    }
  }

  let foundLocation: string | null = null;
  for (const loc of locations) {
    if (new RegExp(`\\b${loc}\\b`, 'i').test(lowerText)) {
      foundLocation = dataSource.find(d => d.State_Name.toLowerCase() === loc)!.State_Name;
      break;
    }
  }
  
  let foundSeason: string | null = null;
  for (const seasonName of SEASON_NAMES) {
    if (lowerText.includes(seasonName)) {
      foundSeason = [...new Set(dataSource.map(d => d.Season.trim()))].find(s => s.toLowerCase() === seasonName) || (seasonName.charAt(0).toUpperCase() + seasonName.slice(1));
      break;
    }
  }
  
  let foundSoil: string | null = null;
  for (const soil of soilTypes) {
    if (new RegExp(`\\b${soil}\\b`, 'i').test(lowerText)) {
      foundSoil = dataSource.find(d => d.Soil_Type?.toLowerCase() === soil)!.Soil_Type!;
      break;
    }
  }

  if (!foundSeason) {
      foundSeason = mapMonthToSeason(lowerText);
  }

  const yearMatch = lowerText.match(/\b(20\d{2})\b/);
  let foundYear = yearMatch ? parseInt(yearMatch[1], 10) : null;

  if (!foundYear && context?.Year) {
      if (/\b(next|following)\syear\b/.test(lowerText)) {
          foundYear = context.Year + 1;
      } else if (/\b(previous|last)\syear\b/.test(lowerText)) {
          foundYear = context.Year - 1;
      }
  }

  return { Crop: foundCrop, State_Name: foundLocation, Year: foundYear, Season: foundSeason, Soil_Type: foundSoil };
};


const mockShapExplainer = {
  shap_values: (): number[] => {
    return FEATURE_NAMES.map(() => Math.random() * 0.5 - 0.25);
  },
};

export const analyzeQuery = async (
    text: string, 
    dataSource: CropData[], 
    rainfallAnomaly: number = 1.0, 
    context: Partial<AnalysisParams> | null = null
): Promise<AnalysisResult> => {
  try {
    const parsedEntities = parseQuery(text, dataSource, context);
    
    const validNewEntities = Object.entries(parsedEntities).reduce((acc, [key, value]) => {
      if (value !== null && value !== undefined) {
        (acc as any)[key] = value;
      }
      return acc;
    }, {} as Partial<AnalysisParams>);

    const finalParams = { ...context, ...validNewEntities };
    const { Crop: crop, State_Name: location, Year: year, Season: season, Soil_Type: soil } = finalParams;

    if (!crop) {
        throw new Error("I couldn't identify a valid crop. Please specify a crop in your query (e.g., 'analyze rice').");
    }
    if (!location) {
        throw new Error(`I couldn't find a valid location for "${crop}". Please specify a location.`);
    }
    if (!season) {
        throw new Error("Please specify an agricultural season in your query (e.g., Kharif, Rabi, Whole Year).");
    }
     if (!year) {
        throw new Error("Please specify a year for your analysis or forecast.");
    }
    
    let finalRainfallAnomaly = context?.rainfallAnomaly ?? rainfallAnomaly;
    if (text.toLowerCase().includes('drought')) {
        finalRainfallAnomaly = 0.8;
    } else if (text.toLowerCase().includes('excessive rain')) {
        finalRainfallAnomaly = 1.2;
    }
    
    let relevantData = dataSource
      .filter(d =>
          d.Crop.toLowerCase() === crop.toLowerCase() &&
          d.State_Name.toLowerCase() === location.toLowerCase() &&
          d.Season.trim().toLowerCase() === season.trim().toLowerCase() &&
          (!soil || (d.Soil_Type && d.Soil_Type.toLowerCase() === soil.toLowerCase())) &&
          d.Year <= year
      )
      .sort((a, b) => b.Year - a.Year);

    let soilTypeFallback = false;
    let seasonFallback = false;

    if (relevantData.length === 0) {
        // Fallback 1: Ignore soil type
        let fallbackData = dataSource
            .filter(d =>
                d.Crop.toLowerCase() === crop.toLowerCase() &&
                d.State_Name.toLowerCase() === location.toLowerCase() &&
                d.Season.trim().toLowerCase() === season.trim().toLowerCase() &&
                d.Year <= year
            )
            .sort((a, b) => b.Year - a.Year);
        
        if (fallbackData.length > 0) {
            relevantData = fallbackData;
            if (soil) soilTypeFallback = true;
        } else {
            // Fallback 2: Ignore season and soil type
            fallbackData = dataSource
                .filter(d =>
                    d.Crop.toLowerCase() === crop.toLowerCase() &&
                    d.State_Name.toLowerCase() === location.toLowerCase() &&
                    d.Year <= year
                )
                .sort((a, b) => b.Year - a.Year);

            if (fallbackData.length > 0) {
                relevantData = fallbackData;
                if (soil) soilTypeFallback = true;
                seasonFallback = true;
            }
        }
    }
    
    if (relevantData.length === 0) {
        let errorMsg = `I couldn't find any historical data for "${crop}" in "${location}" up to the year ${year}. Please try a different query.`;
        throw new Error(errorMsg);
    }

    const baseData = { ...relevantData[0], Year: year, Soil_Type: soil || relevantData[0].Soil_Type };
    
    const lastHistoricalYear = Math.max(...dataSource.map(d => d.Year));
    if (year > lastHistoricalYear) {
        const historicalDataForPrediction = dataSource.filter(d => 
            d.Crop.toLowerCase() === crop.toLowerCase() &&
            d.State_Name.toLowerCase() === location.toLowerCase() &&
            d.Season.trim().toLowerCase() === season.trim().toLowerCase()
        );

        if (historicalDataForPrediction.length < 2) {
             throw new Error(`I can't create a forecast for "${crop}" in "${location}" for the "${season}" season because there isn't enough historical data (at least 2 years are required). Please try analyzing a historical year instead.`);
        }

         const predictionParams: PredictionParams = {
            Crop: crop, State_Name: location, Season: season, Soil_Type: soil, 
            rainfallAnomaly: finalRainfallAnomaly,
            targetYear: year,
        };
        return predictFutureWaste(predictionParams, dataSource);
    }

    const result = await createAnalysisResult(baseData, dataSource, false, finalRainfallAnomaly);
    
    if (soilTypeFallback) {
        result.soil_type_fallback = true;
        result.requested_soil_type = soil!;
    }
    if (seasonFallback) {
        result.season_fallback = true;
        result.requested_season = season;
    }

    return result;

  } catch (error) {
    throw error;
  }
};


const createAnalysisResult = async (
    data: CropData,
    dataSource: CropData[],
    isPrediction: boolean = false,
    rainfallAnomaly: number = 1.0,
    predictionRanges?: Partial<{ [key in keyof CropData]: [number, number] }>
): Promise<AnalysisResult> => {
    const adjustedData = { ...data, Annual_Rainfall: data.Annual_Rainfall * rainfallAnomaly };

    const shap_values = mockShapExplainer.shap_values();
    const shap_explanation = FEATURE_NAMES.map((feature, i) => ({
      feature,
      value: shap_values[i],
    }));

    const aiAnalysis = await getAiAnalysis(
        adjustedData.Crop,
        shap_explanation,
        adjustedData.Yield,
        adjustedData.Market_Access_Score
    );

    const waste_tons = adjustedData.Yield * adjustedData.Area * aiAnalysis.residueRatio;
    const waste_kilotons = waste_tons / 1000;

    const historicalYields = dataSource
        .filter(d => d.Crop === adjustedData.Crop && d.State_Name === adjustedData.State_Name)
        .map(d => d.Yield);
    const max_historical_yield = historicalYields.length > 0 ? Math.max(...historicalYields) : adjustedData.Yield * 1.2;
    
    const efficiency_score = Math.min(100, (adjustedData.Yield / max_historical_yield) * 100);
    
    const historicalDataForCropLoc = dataSource
        .filter(d => d.Crop === data.Crop && d.State_Name === data.State_Name);

    let historical_yield_range: [string, string] | undefined = undefined;
    if (historicalDataForCropLoc.length > 0) {
        const yields = historicalDataForCropLoc.map(d => d.Yield);
        const minYield = Math.min(...yields);
        const maxYield = Math.max(...yields);
        historical_yield_range = [minYield.toFixed(2), maxYield.toFixed(2)];
    }
    
    const result: AnalysisResult = {
      yield: `${adjustedData.Yield.toFixed(2)} tons/ha`,
      waste: `${waste_kilotons.toFixed(2)} kilotons`,
      yield_value: adjustedData.Yield,
      waste_value: waste_kilotons,
      efficiency_score: efficiency_score.toFixed(1),
      market_access_score: (adjustedData.Market_Access_Score).toFixed(2),
      shap_explanation,
      valorization: aiAnalysis.valorization,
      waste_composition: aiAnalysis.wasteComposition,
      params: { 
        Crop: adjustedData.Crop, 
        State_Name: adjustedData.State_Name, 
        Year: adjustedData.Year, 
        Season: adjustedData.Season,
        Soil_Type: adjustedData.Soil_Type,
        rainfallAnomaly: rainfallAnomaly,
      },
      isPrediction,
      historical_yield_range,
      waste_explanation_narrative: aiAnalysis.wasteNarrative,
      valorization_potential_score: aiAnalysis.valorizationScore.toString(),
    };

    if (isPrediction && predictionRanges?.Yield && adjustedData.Area) {
        result.yield_range = [predictionRanges.Yield[0].toFixed(2), predictionRanges.Yield[1].toFixed(2)];
        
        const lowerWaste = predictionRanges.Yield[0] * adjustedData.Area * aiAnalysis.residueRatio / 1000;
        const upperWaste = predictionRanges.Yield[1] * adjustedData.Area * aiAnalysis.residueRatio / 1000;
        result.waste_range = [lowerWaste.toFixed(2), upperWaste.toFixed(2)];
    }
    
    return result;
};

export const getComparisonOptions = (dataSource: CropData[]) => {
    const crops = [...new Set(dataSource.map(d => d.Crop))].sort();
    const locations = [...new Set(dataSource.map(d => d.State_Name))].sort();
    const years = [...new Set(dataSource.map(d => d.Year))].sort((a,b) => b-a);
    const seasons = [...new Set(dataSource.map(d => d.Season.trim()))].sort();
    return { crops, locations, years, seasons };
}

export const analyzeComparison = async (params: ComparisonParams, dataSource: CropData[]): Promise<AnalysisResult[]> => {
    const combinations: { crop: string, location: string }[] = [];
    params.crops.forEach(crop => {
        params.locations.forEach(location => {
            combinations.push({ crop, location });
        });
    });

    const analysisPromises = combinations.map(({ crop, location }) => {
        const relevantData = dataSource
            .filter(d => 
                d.Crop === crop && 
                d.State_Name === location && 
                d.Season.trim().toLowerCase() === params.season.trim().toLowerCase() &&
                d.Year <= params.year
            )
            .sort((a,b) => b.Year - a.Year)[0];
            
        if (relevantData) {
            return (async () => {
                try {
                   return await createAnalysisResult(relevantData, dataSource);
                } catch (error) {
                   console.error(`Failed analysis for ${crop} in ${location}:`, error);
                   return null; 
                }
            })();
        }
        return Promise.resolve(null);
    });
    
    const settledResults = await Promise.all(analysisPromises);
    
    return settledResults.filter((result): result is AnalysisResult => result !== null);
};

export const getComparisonNarrative = async (results: AnalysisResult[]): Promise<string> => {
    if (results.length <= 1) {
        return "Not enough data points to generate a meaningful comparison narrative.";
    }

    try {
        const simplifiedResults = results.map(r => ({
            crop: r.params.Crop,
            location: r.params.State_Name,
            yield: r.yield,
            waste: r.waste,
            efficiency_score: r.efficiency_score,
            market_access_score: r.market_access_score,
        }));

        const prompt = `
            Analyze the following agricultural data which compares crop performance across different locations.
            Data: ${JSON.stringify(simplifiedResults, null, 2)}

            Your task is to provide a concise, data-driven summary. Follow these steps:
            1. For each crop, identify the location with the highest estimated waste.
            2. For that high-waste scenario, explain the MOST LIKELY reasons based on the provided data. For example, is the yield high (leading to more residue), or is the efficiency score low? Is market access a potential issue?
            3. Conclude with a brief, actionable insight or recommendation.

            Keep your entire response under 100 words. Focus on being clear and insightful.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text;

    } catch (error) {
        console.error("Gemini API call failed for comparison narrative:", error);
        return "Could not generate a comparison summary due to an AI service error.";
    }
};

const DB_NAME = 'AgriIntelDB';
const DB_VERSION = 1;
const STORE_NAME = 'customDataStore';
const DATA_KEY = 'customCropData';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
    if (dbPromise) {
        return dbPromise;
    }

    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error("IndexedDB error:", request.error);
            reject(new Error("Failed to open database. Your browser might be in private mode or does not support IndexedDB."));
        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onupgradeneeded = (event) => {
            const dbInstance = (event.target as IDBOpenDBRequest).result;
            if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
                dbInstance.createObjectStore(STORE_NAME);
            }
        };
    });
    return dbPromise;
}

export async function saveCustomData(data: CropData[]): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.put(data, DATA_KEY);

            request.onsuccess = () => resolve();
            request.onerror = () => {
                console.error('Failed to save data to IndexedDB:', request.error);
                if (request.error?.name === 'QuotaExceededError') {
                    reject(new Error('Storage quota exceeded. The dataset is too large to be saved.'));
                } else {
                    reject(new Error('Failed to save custom data.'));
                }
            };
        } catch (error) {
            reject(error);
        }
    });
}

export async function getCustomData(): Promise<CropData[] | null> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.get(DATA_KEY);

            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => {
                console.error('Failed to get data from IndexedDB:', request.error);
                reject(new Error('Failed to retrieve custom data.'));
            };
        } catch (error) {
            reject(error);
        }
    });
}

export async function deleteCustomData(): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.delete(DATA_KEY);

            request.onsuccess = () => resolve();
            request.onerror = () => {
                console.error('Failed to delete data from IndexedDB:', request.error);
                reject(new Error('Failed to delete custom data.'));
            };
        } catch (error) {
            reject(error);
        }
    });
}

export const predictFutureWaste = async (params: PredictionParams, dataSource: CropData[]): Promise<AnalysisResult> => {
  try {
    const { Crop: crop, State_Name: location, Season: season, targetYear, rainfallAnomaly = 1.0, Soil_Type } = params;
    const historicalData = dataSource
        .filter(d => 
            d.Crop.toLowerCase() === crop.toLowerCase() &&
            d.State_Name.toLowerCase() === location.toLowerCase() &&
            d.Season.trim().toLowerCase() === season.trim().toLowerCase() &&
            (!Soil_Type || d.Soil_Type === Soil_Type)
        )
        .sort((a,b) => a.Year - b.Year);
    
    if (historicalData.length < 2) {
        throw new Error(`Not enough historical data for "${crop}" in "${location}" for the "${season}" season to make a reliable prediction. At least 2 data points are required.`);
    }

    // This section is a placeholder for a real ML model prediction.
    // In a real application, this would call a backend service.
    // For this app, we'll simulate a simple trend-based prediction.
    const lastTwoYears = historicalData.slice(-2);
    const trend = lastTwoYears[1].Yield - lastTwoYears[0].Yield;
    const yearsToPredict = targetYear - lastTwoYears[1].Year;
    const predictedYield = lastTwoYears[1].Yield + (trend * yearsToPredict);

    const latestData = historicalData[historicalData.length - 1];
    
    const futureDataPoint: CropData = {
        ...latestData,
        Yield: Math.max(0, predictedYield * (rainfallAnomaly ** 0.5)), // Apply rainfall effect
        Soil_Type: Soil_Type || latestData.Soil_Type,
        Year: targetYear,
    };
    
    const predictionUncertainty = 0.10; // Assume a 10% uncertainty range
    // Fix: Explicitly cast the array to a tuple `[number, number]` to match the expected type in `createAnalysisResult`.
    const predicted_ranges = {
        Yield: [
            futureDataPoint.Yield * (1 - predictionUncertainty),
            futureDataPoint.Yield * (1 + predictionUncertainty),
        ] as [number, number],
    };

    return createAnalysisResult(futureDataPoint, dataSource, true, rainfallAnomaly, predicted_ranges);

  } catch (error) {
    console.error("Prediction failed:", error);
    throw error;
  }
};