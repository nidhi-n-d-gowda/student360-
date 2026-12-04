import { useEffect, useState } from 'react';
import { Clock, MapPin, Plus, Trash2, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { facultyService, timetableService } from '../../api/moduleServices';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TimetablePage() {
  const { user, profile } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const [entries, setEntries] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState(profile?.department || '');
  const [semFilter, setSemFilter] = useState(profile?.semester ? String(profile.semester) : '');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    department: profile?.department || 'CSE',
    semester: profile?.semester || 5,
    section: profile?.section || 'A',
    dayOfWeek: 'Monday',
    subjectCode: '',
    subjectName: '',
    faculty: '',
    classroom: '',
    startTime: '09:00 AM',
    endTime: '10:00 AM',
  });

  const loadTimetable = async () => {
    setLoading(true);
    try {
      const params = isStudent && profile
        ? { department: profile.department, semester: profile.semester, section: profile.section }
        : {
            ...(deptFilter && { department: deptFilter }),
            ...(semFilter && { semester: semFilter }),
          };
      const res = await timetableService.getAll(params);
      setEntries(res.data || []);
      if (isAdmin) {
        const facRes = await facultyService.getAll({ limit: 50 });
        setFacultyList(facRes.data || []);
        if (facRes.data?.length) {
          setForm((f) => ({ ...f, faculty: f.faculty || facRes.data[0]._id }));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimetable();
  }, [deptFilter, semFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await timetableService.create({ ...form, semester: Number(form.semester) });
    setModalOpen(false);
    loadTimetable();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await timetableService.remove(deleteTarget._id);
    setDeleteTarget(null);
    loadTimetable();
  };

  if (loading) return <Loader text="Loading timetable..." />;

  const visibleDays = selectedDay === 'ALL' ? DAYS : [selectedDay];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Class Timetable</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Daily and weekly class schedule</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!isStudent && (
            <>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
              >
                <option value="">All Depts</option>
                <option value="CSE">CSE</option>
                <option value="ISE">ISE</option>
                <option value="ECE">ECE</option>
              </select>
              <select
                value={semFilter}
                onChange={(e) => setSemFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
              >
                <option value="">All Sems</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Sem {s}</option>
                ))}
              </select>
            </>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Slot
            </button>
          )}
        </div>
      </div>

      {/* Day Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedDay('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
            selectedDay === 'ALL'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Full Week
        </button>
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
              selectedDay === day
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleDays.map((day) => {
          const daySlots = entries.filter((e) => e.dayOfWeek === day);
          return (
            <div
              key={day}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{day}</h2>
                <span className="text-[11px] text-slate-400">{daySlots.length} classes</span>
              </div>
              {daySlots.length === 0 ? (
                <p className="text-xs text-slate-400 py-3">No classes scheduled.</p>
              ) : (
                <div className="space-y-3">
                  {daySlots.map((slot) => (
                    <div
                      key={slot._id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                            {slot.subjectCode}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                            {slot.department} S{slot.semester}-{slot.section}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                          {slot.subjectName}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {slot.startTime} – {slot.endTime}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {slot.classroom}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            {slot.faculty?.fullName || 'Faculty'}
                          </span>
                        </div>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(slot)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} title="Add Timetable Slot" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3">
          <input required placeholder="Subject Code (CS501)" value={form.subjectCode} onChange={(e) => setForm({ ...form, subjectCode: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <input required placeholder="Subject Name" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            {facultyList.map((f) => <option key={f._id} value={f._id}>{f.fullName}</option>)}
          </select>
          <input required placeholder="Classroom (LH-301)" value={form.classroom} onChange={(e) => setForm({ ...form, classroom: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <input required placeholder="Department (CSE)" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <input required placeholder="Start (09:00 AM)" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <input required placeholder="End (10:00 AM)" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <button type="submit" className="col-span-2 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Save Slot
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Timetable Slot"
        message="Remove this class from the timetable?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
