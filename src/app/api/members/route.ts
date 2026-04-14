import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  const db = getDb();
  const members = db.prepare("SELECT * FROM members ORDER BY created_at DESC").all() as Record<string, unknown>[];
  const parsed = members.map((m) => ({
    ...m,
    health_conditions: JSON.parse((m.health_conditions as string) || "[]"),
  }));
  return NextResponse.json(parsed);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const id = uuidv4();
  const db = getDb();

  const stmt = db.prepare(`
    INSERT INTO members (id, name, avatar, gender, birthday, height, weight, activity_level, health_conditions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    body.name,
    body.avatar || "",
    body.gender,
    body.birthday,
    body.height,
    body.weight,
    body.activity_level || "moderate",
    JSON.stringify(body.health_conditions || [])
  );

  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(id) as Record<string, unknown>;
  return NextResponse.json({
    ...member,
    health_conditions: JSON.parse((member.health_conditions as string) || "[]"),
  });
}
