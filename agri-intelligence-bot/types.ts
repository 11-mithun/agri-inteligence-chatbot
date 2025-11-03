export interface ShapData {
    feature: string;
    value: number;
}

export interface ValorizationData {
    by_products: string[];
    industrial_uses: string[];
}

export interface AnalysisParams {
    Crop: string;
    State_Name: string;
    Year: number;
    Season: string;
    Soil_Type?: string;
    rainfallAnomaly?: number;
}

export interface PredictionParams extends Omit<AnalysisParams, 'Year'> {
    targetYear: number;
}


export interface AnalysisResult {
    yield: string;
    waste: string;
    yield_value: number;
    waste_value: number;
    efficiency_score: string;
    market_access_score: string;
    shap_explanation: ShapData[];
    valorization: ValorizationData;
    params: AnalysisParams;
    isPrediction?: boolean;
    yield_range?: [string, string];
    waste_range?: [string, string];
    historical_yield_range?: [string, string];
    waste_composition?: { component: string; percentage: number }[];
    waste_explanation_narrative?: string;
    valorization_potential_score?: string;
    soil_type_fallback?: boolean;
    requested_soil_type?: string;
    season_fallback?: boolean;
    requested_season?: string;
}

export type Message =
    | {
        id: string;
        sender: 'user';
        content: string;
      }
    | {
        id: string;
        sender: 'bot';
        content: string | { type: 'loading' } | { type: 'analysis'; data: AnalysisResult };
      };

export interface CropData {
    Crop: string;
    Year: number;
    Season: string;
    State_Name: string;
    Area: number;
    Production: number;
    Annual_Rainfall: number;
    Fertilizer: number;
    Pesticide: number;
    Yield: number;
    Market_Access_Score: number;
    District_Name?: string;
    Annual_Rainfall_mm?: number;
    Mean_Annual_Temp?: number;
    Soil_Type?: string;
    Infrastructure_Score?: string | number;
    Credit_Availability?: number;
    Mechanization_Level?: string;
}

export interface ComparisonParams {
    crops: string[];
    locations: string[];
    year: number;
    season: string;
}
