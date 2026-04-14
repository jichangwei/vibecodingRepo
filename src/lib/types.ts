export interface Member {
  id: string;
  name: string;
  avatar: string;
  gender: "male" | "female";
  birthday: string;
  height: number;
  weight: number;
  activity_level: ActivityLevel;
  health_conditions: string[];
  created_at: string;
  updated_at: string;
}

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";

export interface DietRecord {
  id: string;
  member_id: string;
  meal_type: MealType;
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  image_url: string;
  notes: string;
  recorded_at: string;
  created_at: string;
}

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface NutritionSummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  targetCalories: number;
  meals: {
    breakfast: DietRecord[];
    lunch: DietRecord[];
    dinner: DietRecord[];
    snack: DietRecord[];
  };
}

export interface ExerciseRecommendation {
  name: string;
  description: string;
  duration: string;
  calories_burned: number;
  intensity: "low" | "moderate" | "high";
  icon: string;
  benefits: string[];
}

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  sedentary: "久坐不动",
  light: "轻度活动",
  moderate: "中度活动",
  active: "活跃",
  very_active: "非常活跃",
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: "早餐",
  lunch: "午餐",
  dinner: "晚餐",
  snack: "加餐",
};

export const GENDER_LABELS: Record<string, string> = {
  male: "男",
  female: "女",
};
