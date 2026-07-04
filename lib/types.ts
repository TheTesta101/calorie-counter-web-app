export interface FoodItem {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface AnalysisResult {
  dishName: string;
  items: FoodItem[];
  totalCalories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: "low" | "medium" | "high";
  notes: string;
}

export interface FoodEntry extends AnalysisResult {
  id: string;
  timestamp: number;
}

export interface DayLog {
  date: string; // local YYYY-MM-DD
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  entryCount: number;
}
