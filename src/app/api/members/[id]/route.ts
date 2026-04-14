import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }
  return NextResponse.json({
    ...member,
    health_conditions: JSON.parse((member.health_conditions as string) || "[]"),
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const db = getDb();

  const stmt = db.prepare(`
    UPDATE members SET
      name = ?, avatar = ?, gender = ?, birthday = ?,
      height = ?, weight = ?, activity_level = ?,
      health_conditions = ?, updated_at = datetime('now')
    WHERE id = ?
  `);

  stmt.run(
    body.name,
    body.avatar || "",
    body.gender,
    body.birthday,
    body.height,
    body.weight,
    body.activity_level || "moderate",
    JSON.stringify(body.health_conditions || []),
    id
  );

  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(id) as Record<string, unknown>;
  return NextResponse.json({
    ...member,
    health_conditions: JSON.parse((member.health_conditions as string) || "[]"),
  });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM members WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
