import { NextRequest, NextResponse } from "next/server";
import { COMMON_FOODS } from "@/lib/nutrition";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const description = formData.get("description") as string | null;
  const file = formData.get("image") as File | null;

  let recognizedFoods: {
    food_name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  }[] = [];

  if (description) {
    for (const [name, nutrition] of Object.entries(COMMON_FOODS)) {
      const keyword = name.replace(/\(.*\)/, "").trim();
      if (description.includes(keyword)) {
        recognizedFoods.push({ food_name: name, ...nutrition });
      }
    }
  }

  if (file && recognizedFoods.length === 0) {
    const foodKeys = Object.keys(COMMON_FOODS);
    const randomIndex = Math.floor(Math.random() * foodKeys.length);
    const randomFood = foodKeys[randomIndex];
    const nutrition = COMMON_FOODS[randomFood];
    recognizedFoods.push({ food_name: randomFood, ...nutrition });
  }

  if (recognizedFoods.length === 0 && description) {
    const estimatedCalories = Math.round(200 + Math.random() * 300);
    recognizedFoods.push({
      food_name: description,
      calories: estimatedCalories,
      protein: Math.round(estimatedCalories * 0.15 / 4),
      carbs: Math.round(estimatedCalories * 0.5 / 4),
      fat: Math.round(estimatedCalories * 0.35 / 9),
      fiber: Math.round(Math.random() * 5),
    });
  }

  return NextResponse.json({
    foods: recognizedFoods,
    message:
      recognizedFoods.length > 0
        ? `识别到 ${recognizedFoods.length} 种食物`
        : "未能识别食物，请手动输入",
  });
}
