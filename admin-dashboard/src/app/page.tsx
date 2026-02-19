"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Cat,
  CalendarDays,
  Users,
  Bell,
  Clock,
  RefreshCw,
  LogOut,
  AlertCircle,
  CheckCircle2,
  PawPrint,
} from "lucide-react";

interface Stats {
  total_cats: string;
  total_users: string;
  total_appointments: string;
  today_appointments: string;
  pending_notifications: string;
}

interface Appointment {
  id: string;
  title: string;
  appointment_date: string;
  notified: boolean;
  cat_name: string;
  line_user_id: string;
  owner_name: string;
}

interface CatRecord {
  id: string;
  name: string;
  breed: string;
  birthday: string | null;
  line_user_id: string;
  created_at: string;
  owner_name: string;
}

interface DashboardData {
  stats: Stats;
  todayAppointments: Appointment[];
  upcomingAppointments: Appointment[];
  recentCats: CatRecord[];
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setData(json);
        setError("");
      }
    } catch {
      setError("ไม่สามารถเชื่อมต่อ server ได้");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = async () => {
    document.cookie = "admin_auth=; Max-Age=0; path=/";
    router.push("/login");
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-orange-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">เกิดข้อผิดพลาด</h2>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg transition"
          >
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-xl">
              <PawPrint className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Cat ChCat care assistant Admin</h1>
              <p className="text-xs text-gray-400">Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/appointments"
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-purple-600 hover:bg-purple-50 rounded-lg transition">
              <CalendarDays className="w-4 h-4" /> นัดหมาย
            </Link>
            <Link href="/cats"
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-orange-600 hover:bg-orange-50 rounded-lg transition">
              <Cat className="w-4 h-4" /> แมว
            </Link>
            <div className="w-px h-6 bg-gray-200 mx-1" />
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition"
              title="รีเฟรช"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
              title="ออกจากระบบ"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard icon={<Cat className="w-6 h-6" />} label="แมวทั้งหมด" value={stats?.total_cats || "0"} color="orange" />
          <StatCard icon={<Users className="w-6 h-6" />} label="ผู้ใช้ทั้งหมด" value={stats?.total_users || "0"} color="blue" />
          <StatCard icon={<CalendarDays className="w-6 h-6" />} label="นัดหมายทั้งหมด" value={stats?.total_appointments || "0"} color="purple" />
          <StatCard icon={<Clock className="w-6 h-6" />} label="นัดวันนี้" value={stats?.today_appointments || "0"} color="green" />
          <StatCard icon={<Bell className="w-6 h-6" />} label="รอแจ้งเตือน" value={stats?.pending_notifications || "0"} color="red" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-orange-50 flex items-center gap-2">
              <Clock className="w-5 h-5 text-green-600" />
              <h2 className="font-bold text-gray-800">นัดหมายวันนี้</h2>
              <span className="ml-auto bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                {data?.todayAppointments.length || 0} รายการ
              </span>
            </div>
            <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
              {data?.todayAppointments.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-400">
                  <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>ไม่มีนัดหมายวันนี้</p>
                </div>
              ) : (
                data?.todayAppointments.map((apt) => (
                  <div key={apt.id} className="px-6 py-3 hover:bg-orange-50/50 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">{apt.title}</p>
                        <p className="text-sm text-gray-500">
                          {apt.cat_name} &middot; {formatDateTime(apt.appointment_date)}
                        </p>
                        <p className="text-xs text-gray-400">👤 {apt.owner_name}</p>
                      </div>
                      {apt.notified ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                      ) : (
                        <Bell className="w-5 h-5 text-amber-500 shrink-0" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-orange-50 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-purple-600" />
              <h2 className="font-bold text-gray-800">นัดหมายที่กำลังจะมาถึง</h2>
              <span className="ml-auto bg-purple-100 text-purple-700 text-xs font-medium px-2 py-1 rounded-full">
                {data?.upcomingAppointments.length || 0} รายการ
              </span>
            </div>
            <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
              {data?.upcomingAppointments.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-400">
                  <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>ไม่มีนัดหมายที่กำลังจะมาถึง</p>
                </div>
              ) : (
                data?.upcomingAppointments.map((apt) => (
                  <div key={apt.id} className="px-6 py-3 hover:bg-orange-50/50 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">{apt.title}</p>
                        <p className="text-sm text-gray-500">
                          {apt.cat_name} &middot; {formatDateTime(apt.appointment_date)}
                        </p>
                        <p className="text-xs text-gray-400">👤 {apt.owner_name}</p>
                      </div>
                      {apt.notified ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                      ) : (
                        <Bell className="w-5 h-5 text-amber-500 shrink-0" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Cats */}
        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-orange-50 flex items-center gap-2">
            <Cat className="w-5 h-5 text-orange-600" />
            <h2 className="font-bold text-gray-800">แมวที่ลงทะเบียนล่าสุด</h2>
            <span className="ml-auto bg-orange-100 text-orange-700 text-xs font-medium px-2 py-1 rounded-full">
              {data?.recentCats.length || 0} รายการ
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-orange-50/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">ชื่อแมว</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">สายพันธุ์</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">วันเกิด</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">เจ้าของ</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">ลงทะเบียนเมื่อ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.recentCats.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                      ยังไม่มีแมวลงทะเบียน
                    </td>
                  </tr>
                ) : (
                  data?.recentCats.map((cat) => (
                    <tr key={cat.id} className="hover:bg-orange-50/50 transition">
                      <td className="px-6 py-3 font-medium text-gray-800">{cat.name}</td>
                      <td className="px-6 py-3 text-gray-600">{cat.breed}</td>
                      <td className="px-6 py-3 text-gray-600">
                        {cat.birthday ? formatDate(cat.birthday) : "-"}
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-sm text-gray-700 font-medium">
                          {cat.owner_name}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-gray-500 text-sm">
                        {formatDate(cat.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  const colorMap: Record<string, { bg: string; text: string; iconBg: string }> = {
    orange: { bg: "bg-orange-50", text: "text-orange-600", iconBg: "bg-orange-100" },
    blue: { bg: "bg-blue-50", text: "text-blue-600", iconBg: "bg-blue-100" },
    purple: { bg: "bg-purple-50", text: "text-purple-600", iconBg: "bg-purple-100" },
    green: { bg: "bg-green-50", text: "text-green-600", iconBg: "bg-green-100" },
    red: { bg: "bg-red-50", text: "text-red-600", iconBg: "bg-red-100" },
  };

  const c = colorMap[color] || colorMap.orange;

  return (
    <div className={`${c.bg} rounded-2xl p-4 border border-white/50`}>
      <div className={`${c.iconBg} ${c.text} w-10 h-10 rounded-xl flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}
