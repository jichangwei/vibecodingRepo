"use client";

import { Member, ACTIVITY_LEVEL_LABELS, GENDER_LABELS } from "@/lib/types";
import { calculateAge, calculateBMI, getBMICategory } from "@/lib/nutrition";
import { Edit2, Trash2, User } from "lucide-react";

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

export default function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const age = calculateAge(member.birthday);
  const bmi = calculateBMI(member.weight, member.height);
  const bmiCategory = getBMICategory(bmi);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
            {member.avatar ? (
              <span className="text-2xl">{member.avatar}</span>
            ) : (
              <User className="text-emerald-600" size={24} />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{member.name}</h3>
            <p className="text-sm text-gray-500">
              {GENDER_LABELS[member.gender]} · {age}岁
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(member)}
            className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(member.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">身高</p>
          <p className="font-semibold text-gray-800">{member.height} cm</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">体重</p>
          <p className="font-semibold text-gray-800">{member.weight} kg</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">BMI</p>
          <p className={`font-semibold ${bmiCategory.color}`}>
            {bmi} ({bmiCategory.label})
          </p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">活动水平</p>
          <p className="font-semibold text-gray-800">
            {ACTIVITY_LEVEL_LABELS[member.activity_level]}
          </p>
        </div>
      </div>

      {member.health_conditions.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-gray-500 mb-2">健康状况</p>
          <div className="flex flex-wrap gap-1">
            {member.health_conditions.map((condition, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded-full"
              >
                {condition}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
