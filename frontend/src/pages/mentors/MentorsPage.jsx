import { useEffect, useState } from 'react';
import { Mail, Phone, Clock, Plus, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mentorService } from '../../api/moduleServices';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';

export default function MentorsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const canAnnounce = user?.role === 'faculty' || user?.role === 'admin';

  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [announceTarget, setAnnounceTarget] = useState(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const loadMentors = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        const res = await mentorService.getAll();
        setMentors(res.data || []);
      } else {
        const res = await mentorService.getMyMentor();
        setMentors(res.data ? [res.data] : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentors();
  }, []);

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    await mentorService.announce(announceTarget._id, { title, message });
    setAnnounceTarget(null);
    setTitle('');
    setMessage('');
    loadMentors();
  };

  if (loading) return <Loader text="Loading mentor details..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mentor Portal</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Faculty mentor details, assigned mentees, and mentor announcements
        </p>
      </div>

      {mentors.length === 0 ? (
        <p className="text-sm text-slate-400 py-10 text-center">No mentor assigned yet.</p>
      ) : (
        mentors.map((mentor) => (
          <div key={mentor._id} className="space-y-5">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={mentor.faculty?.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(mentor.faculty?.fullName || 'Mentor')}`}
                  alt={mentor.faculty?.fullName}
                  className="w-16 h-16 rounded-2xl object-cover bg-indigo-100"
                />
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {mentor.faculty?.fullName}
                  </h2>
                  <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {mentor.designation} • {mentor.department}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {mentor.faculty?.email}</span>
                    <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {mentor.faculty?.phone || '—'}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {mentor.officeHours}</span>
                  </div>
                </div>
              </div>

              {canAnnounce && (
                <button
                  type="button"
                  onClick={() => setAnnounceTarget(mentor)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Post Mentor Notice
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="text-sm font-semibold mb-3">Mentor Announcements</h3>
                <div className="space-y-3">
                  {(mentor.announcements || []).map((ann, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <p className="text-sm font-semibold">{ann.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{ann.message}</p>
                    </div>
                  ))}
                  {(!mentor.announcements || mentor.announcements.length === 0) && (
                    <p className="text-xs text-slate-400">No mentor announcements yet.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" />
                  Assigned Mentees ({mentor.assignedStudents?.length || 0})
                </h3>
                <div className="space-y-2.5">
                  {(mentor.assignedStudents || []).map((s) => (
                    <div key={s._id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{s.fullName}</p>
                        <p className="text-slate-500">{s.usn} • Sem {s.semester} ({s.section})</p>
                      </div>
                      <span className="text-slate-400">{s.department}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))
      )}

      <Modal isOpen={Boolean(announceTarget)} title="Post Mentor Announcement" onClose={() => setAnnounceTarget(null)}>
        <form onSubmit={handlePostAnnouncement} className="space-y-4">
          <input required placeholder="Announcement Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <textarea required rows={4} placeholder="Message to mentees..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Publish Notice
          </button>
        </form>
      </Modal>
    </div>
  );
}
