"use client";

import { useState, useEffect, useCallback } from "react";
import { Member, DietRecord, MealType, MEAL_TYPE_LABELS } from "@/lib/types";
import { calculateAge, calculateTDEE } from "@/lib/nutrition";
import DietRecordForm from "@/components/DietRecordForm";
import NutritionChart from "@/components/NutritionChart";
import { Plus, Trash2, Utensils, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addDays, subDays } from "date-fns";
import { zhCN } from "date-fns/locale";

export default function DietPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<string>("");
  const [records, setRecords] = useState<DietRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const fetchMembers = useCallback(async () => {
    const res = await fetch("/api/members");
    const data = await res.json();
    setMembers(data);
    if (data.length > 0 && !selectedMember) {
      setSelectedMember(data[0].id);
    }
  }, [selectedMember]);

  const fetchRecords = useCallback(async () => {
    if (!selectedMember) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/diet-records?member_id=${selectedMember}&date=${selectedDate}`
      );
      const data = await res.json();
      setRecords(data);
    } catch (error) {
      console.error("Failed to fetch records:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedMember, selectedDate]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  useEffect(() => {
    if (selectedMember) {
      fetchRecords();
    }
  }, [selectedMember, selectedDate, fetchRecords]);

  const currentMember = members.find((m) => m.id === selectedMember);
  const targetCalories = currentMember
    ? calculateTDEE(
        currentMember.gender,
        currentMember.weight,
        currentMember.height,
        calculateAge(currentMember.birthday),
        currentMember.activity_level
      )
    : 2000;

  const totalCalories = records.reduce((sum, r) => sum + r.calories, 0);
  const totalProtein = records.reduce((sum, r) => sum + r.protein, 0);
  const totalCarbs = records.reduce((sum, r) => sum + r.carbs, 0);
  const totalFat = records.reduce((sum, r) => sum + r.fat, 0);

  const mealGroups: Record<MealType, DietRecord[]> = {
    breakfast: records.filter((r) => r.meal_type === "breakfast"),
    lunch: records.filter((r) => r.meal_type === "lunch"),
    dinner: records.filter((r) => r.meal_type === "dinner"),
    snack: records.filter((r) => r.meal_type === "snack"),
  };

  const handleSubmit = async (data: {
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
  }) => {
    try {
      await fetch("/api/diet-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setShowForm(false);
      fetchRecords();
    } catch (error) {
      console.error("Failed to add record:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除该记录吗？")) return;
    try {
      await fetch(`/api/diet-records/${id}`, { method: "DELETE" });
      fetchRecords();
    } catch (error) {
      console.error("Failed to delete record:", error);
    }
  };

  const MEAL_ICONS: Record<MealType, string> = {
    breakfast: "🌅",
    lunch: "☀️",
    dinner: "🌙",
    snack: "🍪",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">饮食记录</h1>
          <p className="text-gray-500 mt-1">追踪每日饮食摄入与营养分析</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          disabled={members.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium shadow-sm disabled:opacity-50"
        >
          <Plus size={18} />
          添加记录
        </button>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-20">
          <Utensils className="mx-auto mb-4 text-gray-300" size={64} />
          <h3 className="text-lg font-medium text-gray-500 mb-2">
            请先添加家庭成员
          </h3>
          <p className="text-gray-400">
            在"家庭成员"页面添加成员后，才能记录饮食
          </p>
        </div>
      ) : (
        <>
          {/* Member selector & date */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {members.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMember(m.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                    selectedMember === m.id
                      ? "bg-emerald-100 text-emerald-700 font-medium"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span>{m.avatar}</span>
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() =>
                  setSelectedDate(
                    subDays(new Date(selectedDate), 1)
                      .toISOString()
                      .split("T")[0]
                  )
                }
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-medium text-gray-700 min-w-[120px] text-center">
                {format(new Date(selectedDate), "M月d日 EEEE", {
                  locale: zhCN,
                })}
              </span>
              <button
                onClick={() =>
                  setSelectedDate(
                    addDays(new Date(selectedDate), 1)
                      .toISOString()
                      .split("T")[0]
                  )
                }
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Nutrition summary */}
          {records.length > 0 && (
            <div className="mb-8">
              <NutritionChart
                protein={totalProtein}
                carbs={totalCarbs}
                fat={totalFat}
                targetCalories={targetCalories}
                totalCalories={totalCalories}
              />
            </div>
          )}

          {/* Meal records */}
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <Utensils className="mx-auto mb-3 text-gray-300" size={40} />
              <p className="text-gray-500">今天还没有饮食记录</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-3 text-emerald-600 hover:text-emerald-700 text-sm font-medium"
              >
                立即添加 →
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {(Object.entries(mealGroups) as [MealType, DietRecord[]][]).map(
                ([type, meals]) =>
                  meals.length > 0 && (
                    <div key={type}>
                      <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                        <span>{MEAL_ICONS[type]}</span>
                        {MEAL_TYPE_LABELS[type]}
                        <span className="text-gray-400">
                          ({meals.reduce((s, m) => s + m.calories, 0)} kcal)
                        </span>
                      </h3>
                      <div className="space-y-2">
                        {meals.map((record) => (
                          <div
                            key={record.id}
                            className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between hover:shadow-sm transition-shadow"
                          >
                            <div className="flex items-center gap-3">
                              {record.image_url ? (
                                <img
                                  src={record.image_url}
                                  alt={record.food_name}
                                  className="w-12 h-12 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-xl">
                                  🍽️
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-gray-900">
                                  {record.food_name}
                                </p>
                                <p className="text-xs text-gray-400">
                                  蛋白质 {record.protein}g · 碳水{" "}
                                  {record.carbs}g · 脂肪 {record.fat}g
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-emerald-600">
                                {record.calories} kcal
                              </span>
                              <button
                                onClick={() => handleDelete(record.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
              )}
            </div>
          )}
        </>
      )}

      {showForm && members.length > 0 && (
        <DietRecordForm
          members={members}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
