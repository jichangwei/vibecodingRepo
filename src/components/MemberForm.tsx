"use client";

import { useState } from "react";
import { Member, ActivityLevel, ACTIVITY_LEVEL_LABELS } from "@/lib/types";
import { X, Plus } from "lucide-react";

interface MemberFormProps {
  member?: Member | null;
  onSubmit: (data: Partial<Member>) => void;
  onCancel: () => void;
}

const AVATARS = ["👨", "👩", "👦", "👧", "👴", "👵", "🧑", "👶"];

export default function MemberForm({ member, onSubmit, onCancel }: MemberFormProps) {
  const [name, setName] = useState(member?.name || "");
  const [avatar, setAvatar] = useState(member?.avatar || "👨");
  const [gender, setGender] = useState<"male" | "female">(member?.gender || "male");
  const [birthday, setBirthday] = useState(member?.birthday || "1990-01-01");
  const [height, setHeight] = useState(member?.height?.toString() || "170");
  const [weight, setWeight] = useState(member?.weight?.toString() || "65");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    member?.activity_level || "moderate"
  );
  const [healthConditions, setHealthConditions] = useState<string[]>(
    member?.health_conditions || []
  );
  const [newCondition, setNewCondition] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      avatar,
      gender,
      birthday,
      height: parseFloat(height),
      weight: parseFloat(weight),
      activity_level: activityLevel,
      health_conditions: healthConditions,
    });
  };

  const addCondition = () => {
    if (newCondition.trim()) {
      setHealthConditions([...healthConditions, newCondition.trim()]);
      setNewCondition("");
    }
  };

  const removeCondition = (index: number) => {
    setHealthConditions(healthConditions.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">
            {member ? "编辑成员" : "添加家庭成员"}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              头像
            </label>
            <div className="flex gap-2 flex-wrap">
              {AVATARS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAvatar(a)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all ${
                    avatar === a
                      ? "bg-emerald-100 ring-2 ring-emerald-500"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              姓名
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="请输入姓名"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                性别
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    gender === "male"
                      ? "bg-blue-100 text-blue-700 ring-2 ring-blue-400"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  男
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    gender === "female"
                      ? "bg-pink-100 text-pink-700 ring-2 ring-pink-400"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  女
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                出生日期
              </label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                身高 (cm)
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                required
                min="50"
                max="250"
                step="0.1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                体重 (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                required
                min="10"
                max="300"
                step="0.1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              活动水平
            </label>
            <select
              value={activityLevel}
              onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            >
              {Object.entries(ACTIVITY_LEVEL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              健康状况
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCondition())}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="如：高血压、糖尿病"
              />
              <button
                type="button"
                onClick={addCondition}
                className="px-3 py-2.5 bg-emerald-100 text-emerald-700 rounded-xl hover:bg-emerald-200 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {healthConditions.map((condition, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 text-sm rounded-full"
                >
                  {condition}
                  <button
                    type="button"
                    onClick={() => removeCondition(i)}
                    className="hover:text-amber-900"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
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
              {member ? "保存修改" : "添加成员"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
