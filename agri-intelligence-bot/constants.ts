import { CropData } from "./types";

export const MOCK_CROP_DATA: CropData[] = [
  { Crop: 'Rice', Year: 2025, Season: 'Kharif', State_Name: 'Punjab', Area: 3000, Production: 9000, Annual_Rainfall: 650, Fertilizer: 120, Pesticide: 45, Yield: 3.0, Market_Access_Score: 8.2, Soil_Type: 'Alluvial' },
  { Crop: 'Rice', Year: 2026, Season: 'Kharif', State_Name: 'Punjab', Area: 3100, Production: 9500, Annual_Rainfall: 700, Fertilizer: 125, Pesticide: 47, Yield: 3.06, Market_Access_Score: 8.5, Soil_Type: 'Alluvial' },
  { Crop: 'Wheat', Year: 2025, Season: 'Rabi', State_Name: 'Punjab', Area: 3500, Production: 18000, Annual_Rainfall: 150, Fertilizer: 100, Pesticide: 30, Yield: 5.14, Market_Access_Score: 8.8, Soil_Type: 'Alluvial' },
  { Crop: 'Wheat', Year: 2026, Season: 'Rabi', State_Name: 'Haryana', Area: 2500, Production: 12000, Annual_Rainfall: 120, Fertilizer: 95, Pesticide: 28, Yield: 4.8, Market_Access_Score: 7.9, Soil_Type: 'Alluvial' },
  { Crop: 'Maize', Year: 2026, Season: 'Kharif', State_Name: 'Karnataka', Area: 1200, Production: 4800, Annual_Rainfall: 900, Fertilizer: 80, Pesticide: 22, Yield: 4.0, Market_Access_Score: 7.2, Soil_Type: 'Red' },
  { Crop: 'Sugarcane', Year: 2026, Season: 'Whole Year', State_Name: 'Uttar Pradesh', Area: 2300, Production: 161000, Annual_Rainfall: 1100, Fertilizer: 150, Pesticide: 55, Yield: 70.0, Market_Access_Score: 6.8, Soil_Type: 'Alluvial' },
  { Crop: 'Cotton(lint)', Year: 2026, Season: 'Kharif', State_Name: 'Gujarat', Area: 2600, Production: 1500, Annual_Rainfall: 600, Fertilizer: 110, Pesticide: 60, Yield: 0.57, Market_Access_Score: 8.1, Soil_Type: 'Black' },
  { Crop: 'Groundnut', Year: 2026, Season: 'Kharif', State_Name: 'Gujarat', Area: 1800, Production: 2700, Annual_Rainfall: 750, Fertilizer: 40, Pesticide: 25, Yield: 1.5, Market_Access_Score: 7.5, Soil_Type: 'Sandy' },
  { Crop: 'Jute', Year: 2026, Season: 'Kharif', State_Name: 'West Bengal', Area: 500, Production: 1000, Annual_Rainfall: 1500, Fertilizer: 60, Pesticide: 15, Yield: 2.0, Market_Access_Score: 6.5, Soil_Type: 'Alluvial' },
];

export const FEATURE_NAMES = ['Area', 'Annual_Rainfall', 'Fertilizer', 'Pesticide', 'Market_Access_Score'];

export const SEASON_NAMES = [
    'kharif', 'rabi', 'zaid', 'whole year', 'autumn', 'summer', 'winter'
];