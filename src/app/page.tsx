"use client";

import { useState, useEffect, useCallback } from "react";
import { Member, DietRecord } from "@/lib/types";
import { calculateAge, calculateBMI, getBMICategory, calculateTDEE } from "@/lib/nutrition";
import Link from "next/link";
import {
  Users,
  Utensils,
  Dumbbell,
  TrendingUp,
  Heart,
  ArrowRight,
} from "lucide-react";

export default function HomePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [todayRecords, setTodayRecords] = useState<DietRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [membersRes, recordsRes] = await Promise.all([
        fetch("/api/members"),
        fetch(
          `/api/diet-records?date=${new Date().toISOString().split("T")[0]}`
        ),
      ]);
      const membersData = await membersRes.json();
      const recordsData = await recordsRes.json();
      setMembers(membersData);
      setTodayRecords(recordsData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalCaloriesToday = todayRecords.reduce(
    (sum, r) => sum + r.calories,
    0
  );

  return (
    <div>
      {/* Welcome section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          家庭健康管理
        </h1>
        <p className="text-gray-500 mt-2">
          关爱每一位家人的健康，从日常饮食与运动开始
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
        </div>
      ) : (
        <>
          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-5 text-white">
              <Users size={24} className="mb-3 opacity-80" />
              <p className="text-3xl font-bold">{members.length}</p>
              <p className="text-sm opacity-80 mt-1">家庭成员</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white">
              <Utensils size={24} className="mb-3 opacity-80" />
              <p className="text-3xl font-bold">{todayRecords.length}</p>
              <p className="text-sm opacity-80 mt-1">今日记录</p>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-5 text-white">
              <TrendingUp size={24} className="mb-3 opacity-80" />
              <p className="text-3xl font-bold">{totalCaloriesToday}</p>
              <p className="text-sm opacity-80 mt-1">今日总热量 (kcal)</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-5 text-white">
              <Heart size={24} className="mb-3 opacity-80" />
              <p className="text-3xl font-bold">
                {members.length > 0
                  ? Math.round(
                      members.reduce(
                        (sum, m) =>
                          sum + calculateBMI(m.weight, m.height),
                        0
                      ) / members.length
                    * 10) / 10
                  : "--"}
              </p>
              <p className="text-sm opacity-80 mt-1">平均 BMI</p>
            </div>
          </div>

          {/* Family members overview */}
          {members.length > 0 ? (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  家庭成员概览
                </h2>
                <Link
                  href="/members"
                  className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  查看全部 <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {members.map((member) => {
                  const age = calculateAge(member.birthday);
                  const bmi = calculateBMI(member.weight, member.height);
                  const bmiCat = getBMICategory(bmi);
                  const tdee = calculateTDEE(
                    member.gender,
                    member.weight,
                    member.height,
                    age,
                    member.activity_level
                  );
                  const memberRecords = todayRecords.filter(
                    (r) => r.member_id === member.id
                  );
                  const memberCalories = memberRecords.reduce(
                    (sum, r) => sum + r.calories,
                    0
                  );
                  const caloriePercent = Math.min(
                    Math.round((memberCalories / tdee) * 100),
                    100
                  );

                  return (
                    <div
                      key={member.id}
                      className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-xl">
                          {member.avatar || "👤"}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {member.name}
                          </h3>
                          <p className="text-xs text-gray-400">
                            {age}岁 · BMI{" "}
                            <span className={bmiCat.color}>
                              {bmi} {bmiCat.label}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="mb-2">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>今日热量</span>
                          <span>
                            {memberCalories} / {tdee} kcal
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              caloriePercent > 100
                                ? "bg-red-500"
                                : "bg-emerald-500"
                            }`}
                            style={{ width: `${Math.min(caloriePercent, 100)}%` }}
                          />
                        </div>
                      </div>
                      <p className="text-xs text-gray-400">
                        今日 {memberRecords.length} 条饮食记录
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center mb-8">
              <Users className="mx-auto mb-4 text-gray-300" size={48} />
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                欢迎使用家庭健康管理
              </h3>
              <p className="text-gray-400 mb-4">
                开始添加家庭成员，跟踪每个人的健康状况
              </p>
              <Link
                href="/members"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
              >
                <Users size={18} />
                添加家庭成员
              </Link>
            </div>
          )}

          {/* Quick actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/members"
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all group"
            >
              <div className="p-3 bg-emerald-50 rounded-xl w-fit mb-4 group-hover:bg-emerald-100 transition-colors">
                <Users className="text-emerald-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">管理成员</h3>
              <p className="text-sm text-gray-500">
                添加或编辑家庭成员的基本信息
              </p>
            </Link>

            <Link
              href="/diet"
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all group"
            >
              <div className="p-3 bg-blue-50 rounded-xl w-fit mb-4 group-hover:bg-blue-100 transition-colors">
                <Utensils className="text-blue-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">记录饮食</h3>
              <p className="text-sm text-gray-500">
                拍照或手动记录每餐食物和营养
              </p>
            </Link>

            <Link
              href="/exercise"
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all group"
            >
              <div className="p-3 bg-orange-50 rounded-xl w-fit mb-4 group-hover:bg-orange-100 transition-colors">
                <Dumbbell className="text-orange-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">运动建议</h3>
              <p className="text-sm text-gray-500">
                获取个性化的运动推荐和健康建议
              </p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
