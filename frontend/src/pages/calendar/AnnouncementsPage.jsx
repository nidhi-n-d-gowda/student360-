import { useEffect, useState } from 'react';
import { Calendar, Megaphone, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { announcementService } from '../../api/moduleServices';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const canPost = user?.role === 'admin' || user?.role === 'faculty';

  const [items, setItems] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    message: '',
    category: 'college',
    eventDate: '',
    isPinned: false,
  });

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await announcementService.getAll(categoryFilter ? { category: categoryFilter } : {});
      setItems(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, [categoryFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await announcementService.create({
      ...form,
      ...(form.eventDate ? { eventDate: form.eventDate } : {}),
    });
    setModalOpen(false);
    setForm({ title: '', message: '', category: 'college', eventDate: '', isPinned: false });
    loadAnnouncements();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await announcementService.remove(deleteTarget._id);
    setDeleteTarget(null);
    loadAnnouncements();
  };

  if (loading) return <Loader text="Loading announcements & calendar..." />;

  const filteredItems = items.filter((item) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.message.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notices & Academic Calendar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            College announcements, exam schedules, and important academic dates
          </p>
        </div>
        {canPost && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Post Announcement
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['', 'college', 'exam', 'event', 'academic_calendar', 'department'].map((cat) => (
            <button
              key={cat || 'all'}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat ? cat.replace('_', ' ') : 'All'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter notices..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filteredItems.map((item) => (
          <div
            key={item._id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex items-start justify-between gap-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                  <Megaphone className="w-3.5 h-3.5" />
                  {item.category.replace('_', ' ')}
                </span>
                {item.isPinned && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-semibold">
                    <Pin className="w-3 h-3" /> Pinned
                  </span>
                )}
                {item.eventDate && (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(item.eventDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{item.message}</p>
            </div>
            {canPost && (
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
        {filteredItems.length === 0 && (
          <p className="text-center text-sm text-slate-400 py-10">No matching notices found.</p>
        )}
      </div>

      <Modal isOpen={modalOpen} title="Post Announcement / Event" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              <option value="college">College</option>
              <option value="exam">Exam</option>
              <option value="event">Event</option>
              <option value="academic_calendar">Academic Calendar</option>
              <option value="department">Department</option>
            </select>
            <input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
            Pin announcement to top
          </label>
          <textarea required rows={4} placeholder="Announcement details..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Publish
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Announcement"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
