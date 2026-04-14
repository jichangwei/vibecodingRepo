"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface NutritionChartProps {
  protein: number;
  carbs: number;
  fat: number;
  targetCalories: number;
  totalCalories: number;
}

const COLORS = ["#10b981", "#3b82f6", "#f59e0b"];

export default function NutritionChart({
  protein,
  carbs,
  fat,
  targetCalories,
  totalCalories,
}: NutritionChartProps) {
  const macroData = [
    { name: "蛋白质", value: protein, unit: "g" },
    { name: "碳水化合物", value: carbs, unit: "g" },
    { name: "脂肪", value: fat, unit: "g" },
  ];

  const calorieData = [
    { name: "已摄入", value: totalCalories, fill: totalCalories > targetCalories ? "#ef4444" : "#10b981" },
    { name: "目标", value: targetCalories, fill: "#e5e7eb" },
  ];

  const percentage = Math.min(
    Math.round((totalCalories / targetCalories) * 100),
    100
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Calorie progress */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-sm font-medium text-gray-500 mb-4">今日热量</h3>
        <div className="flex items-center justify-center">
          <div className="relative">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={[
                    { value: Math.min(totalCalories, targetCalories) },
                    { value: Math.max(targetCalories - totalCalories, 0) },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                >
                  <Cell fill={totalCalories > targetCalories ? "#ef4444" : "#10b981"} />
                  <Cell fill="#f3f4f6" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-gray-900">
                {percentage}%
              </span>
              <span className="text-xs text-gray-500">
                {totalCalories}/{targetCalories}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            {totalCalories > targetCalories
              ? `超出 ${totalCalories - targetCalories} kcal`
              : `还可摄入 ${targetCalories - totalCalories} kcal`}
          </p>
        </div>
      </div>

      {/* Macro breakdown */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-sm font-medium text-gray-500 mb-4">营养素分布</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={macroData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 12 }}
              width={70}
            />
            <Tooltip
              formatter={(value) => [`${value}g`, ""]}
              contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb" }}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {macroData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2">
          {macroData.map((item, i) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: COLORS[i] }}
              />
              <span className="text-xs text-gray-600">
                {item.name}: {item.value}g
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
