"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Cat, Pencil, Trash2, X, Check,
  RefreshCw, AlertCircle, ChevronLeft, CalendarDays,
} from "lucide-react";
import Link from "next/link";

interface CatRecord {
  id: string;
  name: string;
  breed: string;
  birthday: string | null;
  line_user_id: string;
  created_at: string;
  appointment_count: number;
}

function formatDate(iso: string | null) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" });
}

function toBirthdayInput(iso: string | null) {
  if (!iso) return "";
  return iso.split("T")[0];
}

export default function CatsPage() {
  const [cats, setCats] = useState<CatRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", breed: "", birthday: "" });
  const router = useRouter();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cats");
      if (res.status === 401) { router.push("/login"); return; }
      setCats(await res.json());
      setError("");
    } catch {
      setError("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const startEdit = (cat: CatRecord) => {
    setEditingId(cat.id);
    setEditForm({ name: cat.name, breed: cat.breed, birthday: toBirthdayInput(cat.birthday) });
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/cats/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (res.ok) { setEditingId(null); fetchData(); }
    } finally { setSaving(false); }
  };

  const deleteCat = async (id: string) => {
    setSaving(true);
    try {
      await fetch(`/api/cats/${id}`, { method: "DELETE" });
      setDeleteConfirm(null);
      fetchData();
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <header className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link href="/" className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <Cat className="w-6 h-6 text-orange-600" />
          <h1 className="text-xl font-bold text-gray-800">จัดการแมว</h1>
          <div className="ml-auto">
            <button onClick={fetchData} className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition">
              <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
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

        {/* Delete Confirm Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
              <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-gray-800 mb-2">ยืนยันการลบแมว?</h2>
              <p className="text-gray-500 text-sm mb-1">แมวและนัดหมายทั้งหมดของแมวตัวนี้</p>
              <p className="text-red-500 text-sm font-medium mb-5">จะถูกลบถาวร ไม่สามารถกู้คืนได้</p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition">ยกเลิก</button>
                <button onClick={() => deleteCat(deleteConfirm)} disabled={saving}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium transition">
                  {saving ? "กำลังลบ..." : "ลบ"}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-2">
            <span className="font-bold text-gray-800">แมวทั้งหมด</span>
            <span className="ml-auto bg-orange-100 text-orange-700 text-xs font-medium px-2 py-1 rounded-full">{cats.length} ตัว</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">ชื่อ</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">สายพันธุ์</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">วันเกิด</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">นัดหมาย</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">LINE User</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">ลงทะเบียน</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">กำลังโหลด...</td></tr>
                ) : cats.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">ไม่มีแมว</td></tr>
                ) : cats.map(cat => (
                  <tr key={cat.id} className="hover:bg-orange-50/30 transition">
                    {editingId === cat.id ? (
                      <>
                        <td className="px-4 py-2">
                          <input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                            className="w-full border border-orange-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                        </td>
                        <td className="px-4 py-2">
                          <input value={editForm.breed} onChange={e => setEditForm(f => ({ ...f, breed: e.target.value }))}
                            className="w-full border border-orange-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                        </td>
                        <td className="px-4 py-2">
                          <input type="date" value={editForm.birthday} onChange={e => setEditForm(f => ({ ...f, birthday: e.target.value }))}
                            className="border border-orange-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-500">{cat.appointment_count}</td>
                        <td className="px-4 py-2">
                          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded font-mono">{cat.line_user_id.slice(0, 10)}...</span>
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-500">{formatDate(cat.created_at)}</td>
                        <td className="px-4 py-2">
                          <div className="flex gap-1">
                            <button onClick={() => saveEdit(cat.id)} disabled={saving}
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
                        <td className="px-4 py-3 font-medium text-gray-800 text-sm">{cat.name}</td>
                        <td className="px-4 py-3 text-gray-600 text-sm">{cat.breed}</td>
                        <td className="px-4 py-3 text-gray-600 text-sm">{formatDate(cat.birthday)}</td>
                        <td className="px-4 py-3">
                          <Link href="/appointments" className="flex items-center gap-1 text-purple-600 hover:text-purple-800 text-sm">
                            <CalendarDays className="w-3.5 h-3.5" />
                            {cat.appointment_count} นัด
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded font-mono">{cat.line_user_id.slice(0, 10)}...</span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{formatDate(cat.created_at)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => startEdit(cat)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition" title="แก้ไข">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => setDeleteConfirm(cat.id)}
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
