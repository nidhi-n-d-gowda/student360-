import { useEffect, useState } from 'react';
import { Award, Edit2, Plus, Printer, Trash2 } from 'lucide-react';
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
import { resultService } from '../../api/moduleServices';
import { getAllStudents } from '../../api/studentService';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0f172a',
  border: 'none',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

const EMPTY_SUBJECT = {
  subjectCode: '',
  subjectName: '',
  internalMarks: 40,
  assignmentMarks: 18,
  examMarks: 80,
  credits: 4,
  grade: 'A',
};

export default function ResultsPage() {
  const { user } = useAuth();
  const canEdit = user?.role === 'faculty' || user?.role === 'admin';
  const isAdmin = user?.role === 'admin';

  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingResult, setEditingResult] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    student: '',
    semester: 5,
    academicYear: '2025-2026',
    sgpa: 8.5,
    cgpa: 8.5,
    subjects: [{ ...EMPTY_SUBJECT }],
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await resultService.getAll();
      const list = res.data || [];
      setResults(list);
      setSelectedIndex((prev) => (prev < list.length ? prev : Math.max(0, list.length - 1)));

      if (canEdit) {
        const stuRes = await getAllStudents({ limit: 50 });
        setStudents(stuRes.data || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingResult(null);
    setForm({
      student: students[0]?._id || '',
      semester: 5,
      academicYear: '2025-2026',
      sgpa: 8.5,
      cgpa: 8.5,
      subjects: [{ ...EMPTY_SUBJECT }],
    });
    setModalOpen(true);
  };

  const openEditModal = (resObj) => {
    setEditingResult(resObj);
    setForm({
      student: resObj.student?._id || resObj.student,
      semester: resObj.semester,
      academicYear: resObj.academicYear || '2025-2026',
      sgpa: resObj.sgpa,
      cgpa: resObj.cgpa,
      subjects: resObj.subjects.map((s) => ({ ...s })),
    });
    setModalOpen(true);
  };

  const handleSubjectChange = (idx, field, value) => {
    setForm((prev) => {
      const updated = [...prev.subjects];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, subjects: updated };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback('');
    try {
      const payload = {
        ...form,
        semester: Number(form.semester),
        sgpa: Number(form.sgpa),
        cgpa: Number(form.cgpa),
        subjects: form.subjects.map((s) => ({
          ...s,
          internalMarks: Number(s.internalMarks),
          assignmentMarks: Number(s.assignmentMarks),
          examMarks: Number(s.examMarks),
          credits: Number(s.credits),
        })),
      };

      if (editingResult) {
        await resultService.update(editingResult._id, payload);
        setFeedback('Marks & result updated successfully.');
      } else {
        await resultService.create(payload);
        setFeedback('Semester result published successfully.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to save result.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await resultService.remove(deleteTarget._id);
    setDeleteTarget(null);
    loadData();
  };

  if (loading) return <Loader text="Loading examination results..." />;

  const current = results[selectedIndex];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Results & Internal Marks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Internal assessments, assignment scores, semester exams, SGPA & CGPA
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {results.length > 0 && (
            <select
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              {results.map((r, idx) => (
                <option key={r._id} value={idx}>
                  {r.student?.fullName ? `${r.student.fullName} — ` : ''}Sem {r.semester} ({r.academicYear})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Result
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-sm">
          {feedback}
        </div>
      )}

      {!current ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-400">
          No results published yet.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Semester</p>
                <p className="mt-1 text-2xl font-extrabold">Sem {current.semester}</p>
                <p className="text-xs text-slate-500 mt-0.5">{current.academicYear}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">SGPA</p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">{current.sgpa}</p>
              <p className="text-xs text-slate-500 mt-0.5">Semester Grade Point</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">CGPA</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{current.cgpa}</p>
              <p className="text-xs text-slate-500 mt-0.5">Cumulative Grade Point</p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-base font-bold mb-4">Subject Marks Breakdown</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={current.subjects}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} />
                  <XAxis dataKey="subjectCode" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="internalMarks" name="Internal (50)" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="assignmentMarks" name="Assignment (20)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="examMarks" name="Exam (100)" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                Detailed Marks Sheet {current.student?.fullName ? `— ${current.student.fullName}` : ''}
              </h3>
              {canEdit && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(current)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-medium cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Update Marks
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(current)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-xs font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Code</th>
                    <th className="px-5 py-3">Subject</th>
                    <th className="px-5 py-3">Internal (50)</th>
                    <th className="px-5 py-3">Assignment (20)</th>
                    <th className="px-5 py-3">Exam (100)</th>
                    <th className="px-5 py-3">Credits</th>
                    <th className="px-5 py-3">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {current.subjects.map((sub) => (
                    <tr key={sub.subjectCode} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400">{sub.subjectCode}</td>
                      <td className="px-5 py-3 font-medium">{sub.subjectName}</td>
                      <td className="px-5 py-3">{sub.internalMarks}</td>
                      <td className="px-5 py-3">{sub.assignmentMarks}</td>
                      <td className="px-5 py-3">{sub.examMarks}</td>
                      <td className="px-5 py-3">{sub.credits}</td>
                      <td className="px-5 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {sub.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={modalOpen}
        title={editingResult ? 'Update Internal & Exam Marks' : 'Publish Semester Result'}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {feedback && (
            <div className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs">
              {feedback}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {!editingResult && (
              <div className="sm:col-span-3">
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
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Semester</label>
              <input type="number" min="1" max="8" required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">SGPA</label>
              <input type="number" step="0.01" min="0" max="10" required value={form.sgpa} onChange={(e) => setForm({ ...form, sgpa: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">CGPA</label>
              <input type="number" step="0.01" min="0" max="10" required value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-slate-500">Subjects</span>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, subjects: [...f.subjects, { ...EMPTY_SUBJECT }] }))}
                className="text-xs text-indigo-600 font-medium hover:underline cursor-pointer"
              >
                + Add Subject
              </button>
            </div>
            {form.subjects.map((sub, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <input required placeholder="Code" value={sub.subjectCode} onChange={(e) => handleSubjectChange(idx, 'subjectCode', e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Subject Name" value={sub.subjectName} onChange={(e) => handleSubjectChange(idx, 'subjectName', e.target.value)} className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input type="number" min="0" max="50" placeholder="Int" value={sub.internalMarks} onChange={(e) => handleSubjectChange(idx, 'internalMarks', e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input type="number" min="0" max="100" placeholder="Exam" value={sub.examMarks} onChange={(e) => handleSubjectChange(idx, 'examMarks', e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Grade" value={sub.grade} onChange={(e) => handleSubjectChange(idx, 'grade', e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
              </div>
            ))}
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer">
            Save Result
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Result"
        message={`Delete Semester ${deleteTarget?.semester} result?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
