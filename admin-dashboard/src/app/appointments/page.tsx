"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays, Plus, Pencil, Trash2, X, Check,
  RefreshCw, Bell, CheckCircle2, AlertCircle, ChevronLeft,
} from "lucide-react";
import Link from "next/link";

interface Appointment {
  id: string;
  title: string;
  appointment_date: string;
  notified: boolean;
  remind_before_hours: number;
  cat_name: string;
  cat_id: string;
  line_user_id: string;
  created_at: string;
}

interface Cat {
  id: string;
  name: string;
  breed: string;
}

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString("th-TH", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const router = useRouter();

  const [editForm, setEditForm] = useState({
    title: "", appointment_date: "", remind_before_hours: 24, notified: false,
  });
  const [addForm, setAddForm] = useState({
    cat_id: "", title: "", appointment_date: "", remind_before_hours: 24,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [aptRes, catRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/cats"),
      ]);
      if (aptRes.status === 401 || catRes.status === 401) { router.push("/login"); return; }
      setAppointments(await aptRes.json());
      setCats(await catRes.json());
      setError("");
    } catch {
      setError("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const startEdit = (apt: Appointment) => {
    setEditingId(apt.id);
    setEditForm({
      title: apt.title,
      appointment_date: toLocalInput(apt.appointment_date),
      remind_before_hours: apt.remind_before_hours,
      notified: apt.notified,
    });
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    try {
      const isoDate = new Date(editForm.appointment_date).toISOString();
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editForm, appointment_date: isoDate }),
      });
      if (res.ok) { setEditingId(null); fetchData(); }
    } finally { setSaving(false); }
  };

  const deleteApt = async (id: string) => {
    setSaving(true);
    try {
      await fetch(`/api/appointments/${id}`, { method: "DELETE" });
      setDeleteConfirm(null);
      fetchData();
    } finally { setSaving(false); }
  };

  const addAppointment = async () => {
    setSaving(true);
    try {
      const isoDate = new Date(addForm.appointment_date).toISOString();
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...addForm, appointment_date: isoDate }),
      });
      if (res.ok) { setShowAdd(false); setAddForm({ cat_id: "", title: "", appointment_date: "", remind_before_hours: 24 }); fetchData(); }
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <header className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link href="/" className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <CalendarDays className="w-6 h-6 text-purple-600" />
          <h1 className="text-xl font-bold text-gray-800">จัดการนัดหมาย</h1>
          <div className="ml-auto flex gap-2">
            <button onClick={fetchData} className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition">
              <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium">
              <Plus className="w-4 h-4" /> เพิ่มนัดหมาย
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        )}

        {/* Add Modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800">เพิ่มนัดหมายใหม่</h2>
                <button onClick={() => setShowAdd(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">แมว</label>
                  <select value={addForm.cat_id} onChange={e => setAddForm(f => ({ ...f, cat_id: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400">
                    <option value="">-- เลือกแมว --</option>
                    {cats.map(c => <option key={c.id} value={c.id}>{c.name} ({c.breed})</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">รายละเอียดนัด</label>
                  <input value={addForm.title} onChange={e => setAddForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="เช่น ฉีดวัคซีนพิษสุนัขบ้า"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">วันและเวลา</label>
                  <input type="datetime-local" value={addForm.appointment_date} onChange={e => setAddForm(f => ({ ...f, appointment_date: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">แจ้งเตือนล่วงหน้า (ชั่วโมง)</label>
                  <input type="number" value={addForm.remind_before_hours} onChange={e => setAddForm(f => ({ ...f, remind_before_hours: parseInt(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowAdd(false)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition">ยกเลิก</button>
                <button onClick={addAppointment} disabled={saving || !addForm.cat_id || !addForm.title || !addForm.appointment_date}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white py-2 rounded-lg text-sm font-medium transition">
                  {saving ? "กำลังบันทึก..." : "บันทึก"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirm Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
              <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-gray-800 mb-2">ยืนยันการลบ?</h2>
              <p className="text-gray-500 text-sm mb-5">นัดหมายนี้จะถูกลบถาวร ไม่สามารถกู้คืนได้</p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition">ยกเลิก</button>
                <button onClick={() => deleteApt(deleteConfirm)} disabled={saving}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium transition">
                  {saving ? "กำลังลบ..." : "ลบ"}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-2">
            <span className="font-bold text-gray-800">นัดหมายทั้งหมด</span>
            <span className="ml-auto bg-purple-100 text-purple-700 text-xs font-medium px-2 py-1 rounded-full">{appointments.length} รายการ</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">แมว</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">รายละเอียด</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">วันที่นัด</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">แจ้งเตือน</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">สถานะ</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">กำลังโหลด...</td></tr>
                ) : appointments.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">ไม่มีนัดหมาย</td></tr>
                ) : appointments.map(apt => (
                  <tr key={apt.id} className="hover:bg-orange-50/30 transition">
                    {editingId === apt.id ? (
                      <>
                        <td className="px-4 py-2 text-sm text-gray-600">{apt.cat_name}</td>
                        <td className="px-4 py-2">
                          <input value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                            className="w-full border border-purple-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                        </td>
                        <td className="px-4 py-2">
                          <input type="datetime-local" value={editForm.appointment_date} onChange={e => setEditForm(f => ({ ...f, appointment_date: e.target.value }))}
                            className="border border-purple-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                        </td>
                        <td className="px-4 py-2">
                          <input type="number" value={editForm.remind_before_hours} onChange={e => setEditForm(f => ({ ...f, remind_before_hours: parseInt(e.target.value) }))}
                            className="w-20 border border-purple-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                          <span className="text-xs text-gray-400 ml-1">ชม.</span>
                        </td>
                        <td className="px-4 py-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={editForm.notified} onChange={e => setEditForm(f => ({ ...f, notified: e.target.checked }))}
                              className="w-4 h-4 accent-green-500" />
                            <span className="text-xs text-gray-600">แจ้งแล้ว</span>
                          </label>
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex gap-1">
                            <button onClick={() => saveEdit(apt.id)} disabled={saving}
                              className="p-1.5 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition">
                              <Check className="w-4 h-4" />
                            </button>
                            <button onClick={() => setEditingId(null)}
                              className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 font-medium text-gray-800 text-sm">{apt.cat_name}</td>
                        <td className="px-4 py-3 text-gray-700 text-sm">{apt.title}</td>
                        <td className="px-4 py-3 text-gray-600 text-sm whitespace-nowrap">{formatDateTime(apt.appointment_date)}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{apt.remind_before_hours} ชม.</td>
                        <td className="px-4 py-3">
                          {apt.notified
                            ? <span className="flex items-center gap-1 text-green-600 text-xs"><CheckCircle2 className="w-4 h-4" />แจ้งแล้ว</span>
                            : <span className="flex items-center gap-1 text-amber-500 text-xs"><Bell className="w-4 h-4" />รอแจ้ง</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => startEdit(apt)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition" title="แก้ไข">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => setDeleteConfirm(apt.id)}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition" title="ลบ">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
