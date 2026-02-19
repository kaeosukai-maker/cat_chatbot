import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = request.cookies.get("admin_auth");
  if (!auth || auth.value !== "true") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [statsResult, todayAppointments, upcomingAppointments, recentCats] =
      await Promise.all([
        pool.query(`
          SELECT
            (SELECT COUNT(*) FROM cats) AS total_cats,
            (SELECT COUNT(DISTINCT line_user_id) FROM cats) AS total_users,
            (SELECT COUNT(*) FROM appointments) AS total_appointments,
            (SELECT COUNT(*) FROM appointments WHERE (appointment_date AT TIME ZONE 'Asia/Bangkok')::date = (NOW() AT TIME ZONE 'Asia/Bangkok')::date) AS today_appointments,
            (SELECT COUNT(*) FROM appointments WHERE appointment_date > NOW() AND notified = false) AS pending_notifications
        `),
        pool.query(`
          SELECT a.id, a.title, a.appointment_date, a.notified, c.name AS cat_name, a.line_user_id,
                 COALESCE(u.display_name, a.line_user_id) AS owner_name
          FROM appointments a
          JOIN cats c ON a.cat_id = c.id
          LEFT JOIN user_states u ON u.line_user_id = a.line_user_id
          WHERE (a.appointment_date AT TIME ZONE 'Asia/Bangkok')::date = (NOW() AT TIME ZONE 'Asia/Bangkok')::date
          ORDER BY a.appointment_date ASC
        `),
        pool.query(`
          SELECT a.id, a.title, a.appointment_date, a.notified, c.name AS cat_name, a.line_user_id,
                 COALESCE(u.display_name, a.line_user_id) AS owner_name
          FROM appointments a
          JOIN cats c ON a.cat_id = c.id
          LEFT JOIN user_states u ON u.line_user_id = a.line_user_id
          WHERE a.appointment_date > NOW()
          ORDER BY a.appointment_date ASC
          LIMIT 20
        `),
        pool.query(`
          SELECT c.id, c.name, c.breed, c.birthday, c.line_user_id, c.created_at,
                 COALESCE(u.display_name, c.line_user_id) AS owner_name
          FROM cats c
          LEFT JOIN user_states u ON u.line_user_id = c.line_user_id
          ORDER BY c.created_at DESC
          LIMIT 20
        `),
      ]);

    return NextResponse.json({
      stats: statsResult.rows[0],
      todayAppointments: todayAppointments.rows,
      upcomingAppointments: upcomingAppointments.rows,
      recentCats: recentCats.rows,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Database connection failed" },
      { status: 500 }
    );
  }
}
