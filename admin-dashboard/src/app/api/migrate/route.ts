import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = request.cookies.get("admin_auth");
  if (!auth || auth.value !== "true") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await pool.query(`
      ALTER TABLE user_states ADD COLUMN IF NOT EXISTS display_name TEXT DEFAULT NULL;
    `);

    return NextResponse.json({
      success: true,
      message: "Migration completed: display_name column added to user_states",
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
