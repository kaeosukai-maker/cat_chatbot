import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

function authCheck(request: NextRequest) {
  const auth = request.cookies.get("admin_auth");
  return auth?.value === "true";
}

export async function GET(request: NextRequest) {
  if (!authCheck(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { rows } = await pool.query(`
    SELECT a.id, a.title, a.appointment_date, a.notified, a.remind_before_hours, a.created_at,
           a.line_user_id, a.cat_id, c.name AS cat_name,
           COALESCE(u.display_name, a.line_user_id) AS owner_name
    FROM appointments a
    JOIN cats c ON a.cat_id = c.id
    LEFT JOIN user_states u ON u.line_user_id = a.line_user_id
    ORDER BY a.appointment_date DESC
  `);
  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  if (!authCheck(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const { cat_id, title, appointment_date, remind_before_hours } = body;
  const cat = await pool.query("SELECT line_user_id FROM cats WHERE id = $1", [cat_id]);
  if (cat.rows.length === 0) return NextResponse.json({ error: "Cat not found" }, { status: 404 });
  const { rows } = await pool.query(
    `INSERT INTO appointments (cat_id, line_user_id, title, appointment_date, remind_before_hours)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [cat_id, cat.rows[0].line_user_id, title, appointment_date, remind_before_hours ?? 24]
  );
  return NextResponse.json(rows[0], { status: 201 });
}
