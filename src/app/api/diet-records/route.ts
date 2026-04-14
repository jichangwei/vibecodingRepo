import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get("member_id");
  const date = searchParams.get("date");

  const db = getDb();
  let query = "SELECT * FROM diet_records WHERE 1=1";
  const queryParams: string[] = [];

  if (memberId) {
    query += " AND member_id = ?";
    queryParams.push(memberId);
  }
  if (date) {
    query += " AND date(recorded_at) = date(?)";
    queryParams.push(date);
  }

  query += " ORDER BY recorded_at DESC";

  const records = db.prepare(query).all(...queryParams);
  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const id = uuidv4();
  const db = getDb();

  const stmt = db.prepare(`
    INSERT INTO diet_records (id, member_id, meal_type, food_name, calories, protein, carbs, fat, fiber, image_url, notes, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    body.member_id,
    body.meal_type,
    body.food_name,
    body.calories || 0,
    body.protein || 0,
    body.carbs || 0,
    body.fat || 0,
    body.fiber || 0,
    body.image_url || "",
    body.notes || "",
    body.recorded_at || new Date().toISOString()
  );

  const record = db.prepare("SELECT * FROM diet_records WHERE id = ?").get(id);
  return NextResponse.json(record);
}
