"use client";

import { useState, useEffect, useCallback } from "react";
import { Member, ExerciseRecommendation, ACTIVITY_LEVEL_LABELS } from "@/lib/types";
import { calculateAge, calculateBMI, getBMICategory, calculateTDEE } from "@/lib/nutrition";
import { Dumbbell, Heart, Flame, Clock, Activity } from "lucide-react";

export default function ExercisePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<string>("");
  const [recommendations, setRecommendations] = useState<ExerciseRecommendation[]>([]);
  const [memberInfo, setMemberInfo] = useState<{
    age: number;
    bmi: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    const res = await fetch("/api/members");
    const data = await res.json();
    setMembers(data);
    if (data.length > 0 && !selectedMember) {
      setSelectedMember(data[0].id);
    }
    setLoading(false);
  }, [selectedMember]);

  const fetchRecommendations = useCallback(async () => {
    if (!selectedMember) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/exercise-recommendations?member_id=${selectedMember}`
      );
      const data = await res.json();
      setRecommendations(data.recommendations);
      setMemberInfo({ age: data.age, bmi: data.bmi });
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedMember]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  useEffect(() => {
    if (selectedMember) {
      fetchRecommendations();
    }
  }, [selectedMember, fetchRecommendations]);

  const currentMember = members.find((m) => m.id === selectedMember);

  const intensityColors = {
    low: "bg-green-100 text-green-700",
    moderate: "bg-yellow-100 text-yellow-700",
    high: "bg-red-100 text-red-700",
  };

  const intensityLabels = {
    low: "低强度",
    moderate: "中强度",
    high: "高强度",
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">运动建议</h1>
        <p className="text-gray-500 mt-1">根据个人身体状况定制的运动方案</p>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-20">
          <Dumbbell className="mx-auto mb-4 text-gray-300" size={64} />
          <h3 className="text-lg font-medium text-gray-500 mb-2">
            请先添加家庭成员
          </h3>
          <p className="text-gray-400">
            在"家庭成员"页面添加成员后，获取个性化运动建议
          </p>
        </div>
      ) : (
        <>
          {/* Member selector */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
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

          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
            </div>
          ) : (
            currentMember &&
            memberInfo && (
              <>
                {/* Health overview */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-white rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <Activity size={16} className="text-blue-600" />
                      </div>
                      <span className="text-xs text-gray-500">BMI</span>
                    </div>
                    <p className={`text-xl font-bold ${getBMICategory(memberInfo.bmi).color}`}>
                      {memberInfo.bmi}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {getBMICategory(memberInfo.bmi).label}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-2 bg-red-50 rounded-lg">
                        <Heart size={16} className="text-red-500" />
                      </div>
                      <span className="text-xs text-gray-500">年龄</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {memberInfo.age}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">岁</p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-2 bg-orange-50 rounded-lg">
                        <Flame size={16} className="text-orange-500" />
                      </div>
                      <span className="text-xs text-gray-500">每日热量</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {calculateTDEE(
                        currentMember.gender,
                        currentMember.weight,
                        currentMember.height,
                        memberInfo.age,
                        currentMember.activity_level
                      )}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">kcal</p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-2 bg-emerald-50 rounded-lg">
                        <Dumbbell size={16} className="text-emerald-600" />
                      </div>
                      <span className="text-xs text-gray-500">活动水平</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {ACTIVITY_LEVEL_LABELS[currentMember.activity_level]}
                    </p>
                  </div>
                </div>

                {/* Recommendations */}
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  推荐运动方案
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{rec.icon}</span>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {rec.name}
                            </h3>
                            <span
                              className={`inline-block px-2 py-0.5 text-xs rounded-full mt-1 ${
                                intensityColors[rec.intensity]
                              }`}
                            >
                              {intensityLabels[rec.intensity]}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-4">
                        {rec.description}
                      </p>

                      <div className="flex items-center gap-4 mb-4 text-sm">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Clock size={14} />
                          <span>{rec.duration}</span>
                        </div>
                        <div className="flex items-center gap-1 text-orange-500">
                          <Flame size={14} />
                          <span>约 {rec.calories_burned} kcal</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {rec.benefits.map((benefit, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full"
                          >
                            {benefit}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tips */}
                <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100">
                  <h3 className="font-semibold text-emerald-800 mb-3">
                    运动小贴士
                  </h3>
                  <ul className="space-y-2 text-sm text-emerald-700">
                    <li className="flex items-start gap-2">
                      <span className="mt-1">✅</span>
                      <span>
                        运动前做好热身，运动后注意拉伸放松
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1">✅</span>
                      <span>
                        每周建议进行 150 分钟中等强度或 75 分钟高强度有氧运动
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1">✅</span>
                      <span>
                        运动时注意补充水分，不要空腹进行高强度运动
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1">✅</span>
                      <span>
                        如有不适请立即停止运动，并咨询医生建议
                      </span>
                    </li>
                  </ul>
                </div>
              </>
            )
          )}
        </>
      )}
    </div>
  );
}
