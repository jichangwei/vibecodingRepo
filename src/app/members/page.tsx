"use client";

import { useState, useEffect, useCallback } from "react";
import { Member } from "@/lib/types";
import MemberCard from "@/components/MemberCard";
import MemberForm from "@/components/MemberForm";
import { UserPlus, Users } from "lucide-react";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    try {
      const res = await fetch("/api/members");
      const data = await res.json();
      setMembers(data);
    } catch (error) {
      console.error("Failed to fetch members:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleSubmit = async (data: Partial<Member>) => {
    try {
      if (editingMember) {
        await fetch(`/api/members/${editingMember.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      } else {
        await fetch("/api/members", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      }
      setShowForm(false);
      setEditingMember(null);
      fetchMembers();
    } catch (error) {
      console.error("Failed to save member:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除该成员吗？相关的饮食记录也会一并删除。")) return;
    try {
      await fetch(`/api/members/${id}`, { method: "DELETE" });
      fetchMembers();
    } catch (error) {
      console.error("Failed to delete member:", error);
    }
  };

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">家庭成员</h1>
          <p className="text-gray-500 mt-1">管理家庭成员的基础健康信息</p>
        </div>
        <button
          onClick={() => {
            setEditingMember(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium shadow-sm"
        >
          <UserPlus size={18} />
          添加成员
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
        </div>
      ) : members.length === 0 ? (
        <div className="text-center py-20">
          <Users className="mx-auto mb-4 text-gray-300" size={64} />
          <h3 className="text-lg font-medium text-gray-500 mb-2">
            还没有家庭成员
          </h3>
          <p className="text-gray-400 mb-6">
            点击上方按钮添加您的第一位家庭成员
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
          >
            立即添加
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showForm && (
        <MemberForm
          member={editingMember}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingMember(null);
          }}
        />
      )}
    </div>
  );
}
