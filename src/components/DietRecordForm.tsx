"use client";

import { useState, useRef } from "react";
import { Member, MealType, MEAL_TYPE_LABELS } from "@/lib/types";
import { COMMON_FOODS } from "@/lib/nutrition";
import { Camera, Search, X, Loader2 } from "lucide-react";

interface DietRecordFormProps {
  members: Member[];
  onSubmit: (data: {
    member_id: string;
    meal_type: MealType;
    food_name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    image_url: string;
    recorded_at: string;
  }) => void;
  onCancel: () => void;
}

export default function DietRecordForm({
  members,
  onSubmit,
  onCancel,
}: DietRecordFormProps) {
  const [memberId, setMemberId] = useState(members[0]?.id || "");
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [fiber, setFiber] = useState("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recordedAt, setRecordedAt] = useState(
    new Date().toISOString().split("T")[0]
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredFoods = Object.entries(COMMON_FOODS).filter(([name]) =>
    name.includes(foodName)
  );

  const selectFood = (
    name: string,
    nutrition: { calories: number; protein: number; carbs: number; fat: number; fiber: number }
  ) => {
    setFoodName(name);
    setCalories(nutrition.calories.toString());
    setProtein(nutrition.protein.toString());
    setCarbs(nutrition.carbs.toString());
    setFat(nutrition.fat.toString());
    setFiber(nutrition.fiber.toString());
    setShowSuggestions(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);

    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      if (foodName) formData.append("description", foodName);

      const res = await fetch("/api/diet-records/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.foods && data.foods.length > 0) {
        const food = data.foods[0];
        setFoodName(food.food_name);
        setCalories(food.calories.toString());
        setProtein(food.protein.toString());
        setCarbs(food.carbs.toString());
        setFat(food.fat.toString());
        setFiber(food.fiber.toString());
      }
    } catch {
      console.error("Failed to analyze image");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyzeText = async () => {
    if (!foodName.trim()) return;
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("description", foodName);

      const res = await fetch("/api/diet-records/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.foods && data.foods.length > 0) {
        const food = data.foods[0];
        setFoodName(food.food_name);
        setCalories(food.calories.toString());
        setProtein(food.protein.toString());
        setCarbs(food.carbs.toString());
        setFat(food.fat.toString());
        setFiber(food.fiber.toString());
      }
    } catch {
      console.error("Failed to analyze text");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      member_id: memberId,
      meal_type: mealType,
      food_name: foodName,
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fat: parseFloat(fat) || 0,
      fiber: parseFloat(fiber) || 0,
      image_url: imagePreview,
      recorded_at: recordedAt,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">添加饮食记录</h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                家庭成员
              </label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.avatar} {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                餐次
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              日期
            </label>
            <input
              type="date"
              value={recordedAt}
              onChange={(e) => setRecordedAt(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          {/* Image upload area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              拍照识别食物
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition-all"
            >
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Food"
                    className="max-h-40 mx-auto rounded-lg"
                  />
                  {analyzing && (
                    <div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center">
                      <Loader2
                        className="animate-spin text-white"
                        size={32}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-gray-400">
                  <Camera className="mx-auto mb-2" size={32} />
                  <p className="text-sm">点击上传食物照片</p>
                  <p className="text-xs mt-1">支持自动识别食物热量</p>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Food name with suggestions */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              食物名称
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={foodName}
                onChange={(e) => {
                  setFoodName(e.target.value);
                  setShowSuggestions(e.target.value.length > 0);
                }}
                onFocus={() => foodName && setShowSuggestions(true)}
                required
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="输入食物名称或描述"
              />
              <button
                type="button"
                onClick={handleAnalyzeText}
                disabled={analyzing}
                className="px-4 py-2.5 bg-emerald-100 text-emerald-700 rounded-xl hover:bg-emerald-200 transition-colors disabled:opacity-50"
              >
                {analyzing ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Search size={20} />
                )}
              </button>
            </div>

            {showSuggestions && filteredFoods.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                {filteredFoods.map(([name, nutrition]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => selectFood(name, nutrition)}
                    className="w-full px-4 py-2.5 text-left hover:bg-emerald-50 flex justify-between items-center text-sm"
                  >
                    <span>{name}</span>
                    <span className="text-gray-400">{nutrition.calories} kcal</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Nutrition details */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                热量 (kcal)
              </label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                蛋白质 (g)
              </label>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                碳水化合物 (g)
              </label>
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                脂肪 (g)
              </label>
              <input
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium"
            >
              添加记录
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
