import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  calculateAge,
  calculateBMI,
  generateExerciseRecommendations,
} from "@/lib/nutrition";
import { ActivityLevel } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get("member_id");

  if (!memberId) {
    return NextResponse.json(
      { error: "member_id is required" },
      { status: 400 }
    );
  }

  const db = getDb();
  const member = db
    .prepare("SELECT * FROM members WHERE id = ?")
    .get(memberId) as Record<string, unknown> | undefined;

  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  const age = calculateAge(member.birthday as string);
  const bmi = calculateBMI(member.weight as number, member.height as number);
  const healthConditions = JSON.parse(
    (member.health_conditions as string) || "[]"
  );

  const recommendations = generateExerciseRecommendations(
    age,
    bmi,
    member.gender as "male" | "female",
    member.activity_level as ActivityLevel,
    healthConditions
  );

  return NextResponse.json({
    member: {
      ...member,
      health_conditions: healthConditions,
    },
    age,
    bmi,
    recommendations,
  });
}
