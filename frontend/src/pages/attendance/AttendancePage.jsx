import { useEffect, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { attendanceService } from '../../api/moduleServices';
import { getAllStudents } from '../../api/studentService';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function AttendancePage() {
  const { user, profile } = useAuth();
  const isStudent = user?.role === 'student';
  const canMark = user?.role === 'faculty' || user?.role === 'admin';
  const isAdmin = user?.role === 'admin';

  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    student: '',
    subjectCode: 'CS501',
    subjectName: 'Database Management Systems',
    date: new Date().toISOString().slice(0, 10),
    status: 'present',
    semester: 5,
    section: 'A',
  });

  const loadAttendanceData = async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    try {
      const [sumRes, recRes] = await Promise.all([
        attendanceService.getSummary(targetId),
        attendanceService.getAll({ studentId: targetId, limit: 50 }),
      ]);
      setSummary(sumRes.data);
      setRecords(recRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      if (isStudent && profile?._id) {
        setSelectedStudentId(profile._id);
        await loadAttendanceData(profile._id);
      } else if (!isStudent) {
        const res = await getAllStudents({ limit: 50 });
        const list = res.data || [];
        setStudents(list);
        if (list.length > 0) {
          setSelectedStudentId(list[0]._id);
          setForm((f) => ({ ...f, student: list[0]._id }));
          await loadAttendanceData(list[0]._id);
        } else {
          setLoading(false);
        }
      }
    };
    init();
  }, [isStudent, profile?._id]);

  const handleStudentChange = (id) => {
    setSelectedStudentId(id);
    setForm((f) => ({ ...f, student: id }));
    loadAttendanceData(id);
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    try {
      await attendanceService.mark({ ...form, semester: Number(form.semester) });
      setModalOpen(false);
      setFeedback('Attendance marked successfully.');
      loadAttendanceData(selectedStudentId);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to mark attendance.');
    }
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = rec.status === 'present' ? 'absent' : 'present';
    await attendanceService.update(rec._id, { status: nextStatus });
    loadAttendanceData(selectedStudentId);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await attendanceService.remove(deleteTarget._id);
    setDeleteTarget(null);
    loadAttendanceData(selectedStudentId);
  };

  if (loading) return <Loader text="Loading attendance records..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Attendance Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track overall, subject-wise, and monthly attendance records
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!isStudent && students.length > 0 && (
            <select
              value={selectedStudentId}
              onChange={(e) => handleStudentChange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} ({s.usn})
                </option>
              ))}
            </select>
          )}
          {canMark && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Mark Attendance
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-sm">
          {feedback}
        </div>
      )}

      {summary?.belowRequirement && (
        <div className="flex items-center gap-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-5 py-4 text-rose-800 dark:text-rose-200 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>
            Attendance is <strong>{summary.overallPercentage}%</strong> — below the required{' '}
            <strong>{summary.minRequiredPercentage}%</strong> threshold.
          </span>
        </div>
      )}

      {/* Overall + Subject Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Overall Summary</h2>
            <span
              className={`text-2xl font-bold ${
                summary?.belowRequirement ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {summary?.overallPercentage ?? 0}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                summary?.belowRequirement ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, summary?.overallPercentage ?? 0)}%` }}
            />
          </div>
          <div className="space-y-3 pt-2">
            {(summary?.subjectWise || []).map((sub) => (
              <div key={sub.subjectCode} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{sub.subjectCode} – {sub.subjectName}</span>
                  <span className="font-semibold">{sub.percentage}% ({sub.present}/{sub.total})</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${sub.percentage < 75 ? 'bg-rose-500' : 'bg-indigo-600'}`}
                    style={{ width: `${sub.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold mb-4">Monthly Attendance Trend (%)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.monthlyTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="percentage" name="Attendance %" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 font-semibold text-sm">
          Attendance History
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Status</th>
                {canMark && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {records.map((rec) => (
                <tr key={rec._id}>
                  <td className="px-5 py-3">{new Date(rec.date).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <span className="font-mono text-xs mr-2 text-indigo-600 dark:text-indigo-400">
                      {rec.subjectCode}
                    </span>
                    {rec.subjectName}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={rec.status} />
                  </td>
                  {canMark && (
                    <td className="px-5 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(rec)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Toggle
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rec)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} title="Mark Attendance" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleMarkAttendance} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Student</label>
            <select
              required
              value={form.student}
              onChange={(e) => setForm({ ...form, student: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.fullName} ({s.usn})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Subject Code</label>
              <input required value={form.subjectCode} onChange={(e) => setForm({ ...form, subjectCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Subject Name</label>
              <input required value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer">
            Save Attendance
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Attendance Record"
        message="Are you sure you want to delete this attendance entry?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
