import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

function authCheck(request: NextRequest) {
  const auth = request.cookies.get("admin_auth");
  return auth?.value === "true";
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authCheck(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const { title, appointment_date, remind_before_hours, notified } = body;
  const { rows } = await pool.query(
    `UPDATE appointments SET title=$1, appointment_date=$2, remind_before_hours=$3, notified=$4
     WHERE id=$5 RETURNING *`,
    [title, appointment_date, remind_before_hours, notified, id]
  );
  if (rows.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authCheck(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await pool.query("DELETE FROM appointments WHERE id=$1", [id]);
  return NextResponse.json({ success: true });
}
