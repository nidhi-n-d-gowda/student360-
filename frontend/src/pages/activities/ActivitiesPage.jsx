import { useEffect, useState } from 'react';
import { ExternalLink, Plus, Trash2, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { activityService } from '../../api/moduleServices';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CATEGORIES = ['hackathon', 'workshop', 'internship', 'technical', 'cultural', 'certification'];

export default function ActivitiesPage() {
  const { user } = useAuth();
  const canAdd = user?.role === 'student' || user?.role === 'admin';

  const [activities, setActivities] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    category: 'hackathon',
    organizer: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
    certificateUrl: '',
  });

  const loadActivities = async () => {
    setLoading(true);
    try {
      const res = await activityService.getAll(categoryFilter ? { category: categoryFilter } : {});
      setActivities(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, [categoryFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await activityService.create(form);
    setModalOpen(false);
    setForm({
      title: '',
      category: 'hackathon',
      organizer: '',
      date: new Date().toISOString().slice(0, 10),
      description: '',
      certificateUrl: '',
    });
    loadActivities();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await activityService.remove(deleteTarget._id);
    setDeleteTarget(null);
    loadActivities();
  };

  if (loading) return <Loader text="Loading activities..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Activities & Certifications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Hackathons, workshops, internships, technical/cultural events & certificates
          </p>
        </div>
        {canAdd && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Activity
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter('')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
            categoryFilter === ''
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activities.map((act) => (
          <div
            key={act._id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" />
                  {act.category}
                </span>
                <StatusBadge status={act.status} />
              </div>
              <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">{act.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {act.organizer} • {new Date(act.date).toLocaleDateString()}
              </p>
              {act.description && (
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{act.description}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              {act.certificateUrl ? (
                <a
                  href={act.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View Certificate <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-slate-400">No certificate URL</span>
              )}
              {canAdd && (
                <button
                  type="button"
                  onClick={() => setDeleteTarget(act)}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <p className="col-span-full text-center text-sm text-slate-400 py-10">No activities found.</p>
        )}
      </div>

      <Modal isOpen={modalOpen} title="Add Activity / Certification" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <input required placeholder="Organizer" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <input placeholder="Certificate URL (optional)" value={form.certificateUrl} onChange={(e) => setForm({ ...form, certificateUrl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <textarea rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Save Activity
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Activity"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
