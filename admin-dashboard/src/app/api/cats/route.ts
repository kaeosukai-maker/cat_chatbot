import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

function authCheck(request: NextRequest) {
  const auth = request.cookies.get("admin_auth");
  return auth?.value === "true";
}

export async function GET(request: NextRequest) {
  if (!authCheck(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { rows } = await pool.query(`
    SELECT c.*, COUNT(a.id)::int AS appointment_count
    FROM cats c
    LEFT JOIN appointments a ON a.cat_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);
  return NextResponse.json(rows);
}
