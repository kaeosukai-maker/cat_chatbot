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
  const { name, breed, birthday } = body;
  const { rows } = await pool.query(
    `UPDATE cats SET name=$1, breed=$2, birthday=$3 WHERE id=$4 RETURNING *`,
    [name, breed, birthday || null, id]
  );
  if (rows.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authCheck(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await pool.query("DELETE FROM cats WHERE id=$1", [id]);
  return NextResponse.json({ success: true });
}
