import { ActivityLevel, ExerciseRecommendation } from "./types";

export function calculateAge(birthday: string): number {
  const birth = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function calculateBMI(weight: number, height: number): number {
  const heightM = height / 100;
  return Math.round((weight / (heightM * heightM)) * 10) / 10;
}

export function getBMICategory(bmi: number): {
  label: string;
  color: string;
} {
  if (bmi < 18.5) return { label: "偏瘦", color: "text-blue-500" };
  if (bmi < 24) return { label: "正常", color: "text-green-500" };
  if (bmi < 28) return { label: "偏胖", color: "text-yellow-500" };
  return { label: "肥胖", color: "text-red-500" };
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateTDEE(
  gender: "male" | "female",
  weight: number,
  height: number,
  age: number,
  activityLevel: ActivityLevel
): number {
  let bmr: number;
  if (gender === "male") {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function generateExerciseRecommendations(
  age: number,
  bmi: number,
  gender: "male" | "female",
  activityLevel: ActivityLevel,
  healthConditions: string[]
): ExerciseRecommendation[] {
  const recommendations: ExerciseRecommendation[] = [];
  const isElderly = age >= 60;
  const isOverweight = bmi >= 24;
  const hasJointIssues = healthConditions.some(
    (c) => c.includes("关节") || c.includes("膝盖")
  );
  const hasHeartIssues = healthConditions.some(
    (c) => c.includes("心脏") || c.includes("高血压") || c.includes("心血管")
  );

  if (!hasJointIssues) {
    recommendations.push({
      name: "快走",
      description: isElderly
        ? "在公园或小区内进行轻松快走，保持舒适的速度"
        : "保持较快步速行走，适当摆臂增加运动量",
      duration: isElderly ? "20-30分钟" : "30-45分钟",
      calories_burned: isElderly ? 120 : 200,
      intensity: "low",
      icon: "🚶",
      benefits: ["改善心血管健康", "增强下肢力量", "促进新陈代谢"],
    });
  }

  if (!hasHeartIssues && !isElderly) {
    recommendations.push({
      name: "慢跑",
      description: "以舒适的速度慢跑，保持能正常对话的强度",
      duration: "20-30分钟",
      calories_burned: 300,
      intensity: "moderate",
      icon: "🏃",
      benefits: ["增强心肺功能", "燃烧脂肪", "释放压力"],
    });
  }

  recommendations.push({
    name: "瑜伽",
    description: isElderly
      ? "选择简单的体式，注重呼吸和柔韧性"
      : "结合力量体式和放松体式的综合练习",
    duration: "30-45分钟",
    calories_burned: 150,
    intensity: "low",
    icon: "🧘",
    benefits: ["提高柔韧性", "增强核心力量", "缓解压力和焦虑"],
  });

  if (!hasJointIssues && !isElderly) {
    recommendations.push({
      name: "力量训练",
      description: isOverweight
        ? "以中等重量进行全身训练，注重复合动作"
        : "系统性的抗阻训练，逐渐增加负荷",
      duration: "30-45分钟",
      calories_burned: 250,
      intensity: "high",
      icon: "💪",
      benefits: ["增加肌肉量", "提高基础代谢", "强健骨骼"],
    });
  }

  recommendations.push({
    name: "游泳",
    description: "低冲击有氧运动，适合各种体质",
    duration: "30-45分钟",
    calories_burned: 350,
    intensity: "moderate",
    icon: "🏊",
    benefits: ["全身运动", "保护关节", "增强心肺功能"],
  });

  if (isElderly || hasJointIssues) {
    recommendations.push({
      name: "太极拳",
      description: "缓慢流畅的动作，注重身心协调",
      duration: "20-30分钟",
      calories_burned: 100,
      intensity: "low",
      icon: "🥋",
      benefits: ["改善平衡能力", "增强协调性", "促进身心放松"],
    });
  }

  if (!isElderly) {
    recommendations.push({
      name: "骑自行车",
      description: "户外或室内骑行，自行调节强度",
      duration: "30-45分钟",
      calories_burned: 280,
      intensity: "moderate",
      icon: "🚴",
      benefits: ["锻炼下肢肌肉", "低关节冲击", "改善心肺功能"],
    });
  }

  if (activityLevel === "sedentary" || activityLevel === "light") {
    recommendations.push({
      name: "拉伸运动",
      description: "全身性拉伸，特别关注肩颈和腰背",
      duration: "15-20分钟",
      calories_burned: 50,
      intensity: "low",
      icon: "🤸",
      benefits: ["缓解久坐疲劳", "预防肌肉僵硬", "改善体态"],
    });
  }

  return recommendations;
}

export const COMMON_FOODS: Record<
  string,
  { calories: number; protein: number; carbs: number; fat: number; fiber: number }
> = {
  "米饭(一碗)": { calories: 230, protein: 4, carbs: 50, fat: 0.5, fiber: 0.5 },
  "面条(一碗)": { calories: 280, protein: 8, carbs: 55, fat: 1.5, fiber: 2 },
  "馒头(一个)": { calories: 220, protein: 7, carbs: 45, fat: 1, fiber: 1.5 },
  "面包(两片)": { calories: 180, protein: 6, carbs: 34, fat: 2, fiber: 2 },
  "鸡胸肉(100g)": { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  "牛肉(100g)": { calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0 },
  "猪肉(100g)": { calories: 242, protein: 17, carbs: 0, fat: 20, fiber: 0 },
  "三文鱼(100g)": { calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0 },
  "鸡蛋(一个)": { calories: 72, protein: 6.3, carbs: 0.4, fat: 5, fiber: 0 },
  "牛奶(250ml)": { calories: 150, protein: 8, carbs: 12, fat: 8, fiber: 0 },
  "苹果(一个)": { calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4 },
  "香蕉(一根)": { calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3 },
  "西兰花(100g)": { calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6 },
  "番茄(一个)": { calories: 22, protein: 1, carbs: 5, fat: 0.2, fiber: 1.5 },
  "豆腐(100g)": { calories: 76, protein: 8, carbs: 2, fat: 4.8, fiber: 0.3 },
  "酸奶(200ml)": { calories: 130, protein: 5, carbs: 18, fat: 3, fiber: 0 },
  "坚果(30g)": { calories: 185, protein: 5, carbs: 6, fat: 16, fiber: 2 },
  "沙拉(一份)": { calories: 120, protein: 3, carbs: 12, fat: 7, fiber: 3 },
  "汉堡(一个)": { calories: 540, protein: 25, carbs: 40, fat: 30, fiber: 2 },
  "披萨(一片)": { calories: 285, protein: 12, carbs: 36, fat: 10, fiber: 2 },
  "炒青菜(一份)": { calories: 80, protein: 3, carbs: 5, fat: 5, fiber: 3 },
  "红烧肉(一份)": { calories: 450, protein: 20, carbs: 10, fat: 35, fiber: 0 },
  "宫保鸡丁(一份)": { calories: 320, protein: 22, carbs: 15, fat: 18, fiber: 2 },
  "麻婆豆腐(一份)": { calories: 220, protein: 14, carbs: 8, fat: 15, fiber: 1 },
  "蛋炒饭(一份)": { calories: 380, protein: 12, carbs: 55, fat: 12, fiber: 1 },
  "饺子(10个)": { calories: 400, protein: 16, carbs: 50, fat: 14, fiber: 2 },
  "粥(一碗)": { calories: 120, protein: 3, carbs: 26, fat: 0.5, fiber: 0.5 },
  "包子(一个)": { calories: 200, protein: 7, carbs: 30, fat: 6, fiber: 1 },
};

export function recognizeFoodFromText(text: string): {
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
} | null {
  const lowerText = text.toLowerCase();
  for (const [name, nutrition] of Object.entries(COMMON_FOODS)) {
    const keywords = name.replace(/\(.*\)/, "").trim();
    if (lowerText.includes(keywords)) {
      return { food_name: name, ...nutrition };
    }
  }
  return null;
}
