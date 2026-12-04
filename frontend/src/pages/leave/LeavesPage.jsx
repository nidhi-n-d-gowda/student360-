import { useEffect, useState } from 'react';
import { Check, MessageSquare, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { leaveService } from '../../api/moduleServices';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export default function LeavesPage() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const canReview = user?.role === 'faculty' || user?.role === 'admin';

  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('approved');
  const [remarks, setRemarks] = useState('');

  const [form, setForm] = useState({
    leaveType: 'personal',
    fromDate: '',
    toDate: '',
    reason: '',
  });

  const loadLeaves = async () => {
    setLoading(true);
    try {
      const res = await leaveService.getAll();
      setLeaves(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    await leaveService.create(form);
    setModalOpen(false);
    setForm({ leaveType: 'personal', fromDate: '', toDate: '', reason: '' });
    loadLeaves();
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    await leaveService.updateStatus(reviewTarget._id, {
      status: reviewStatus,
      remarks: remarks || (reviewStatus === 'approved' ? 'Approved' : 'Rejected'),
    });
    setReviewTarget(null);
    setRemarks('');
    loadLeaves();
  };

  const handleCancel = async (id) => {
    await leaveService.remove(id);
    loadLeaves();
  };

  if (loading) return <Loader text="Loading leave requests..." />;

  const filtered = statusFilter ? leaves.filter((l) => l.status === statusFilter) : leaves;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leave Applications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isStudent ? 'Apply for leave and track approval status' : 'Review and approve student leave requests'}
          </p>
        </div>
        {isStudent && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Apply for Leave
          </button>
        )}
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['', 'pending', 'approved', 'rejected'].map((st) => {
          const count = st ? leaves.filter((l) => l.status === st).length : leaves.length;
          return (
            <button
              key={st || 'all'}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <span>{st || 'All'}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-white/10 text-[10px]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase text-slate-500">
              <tr>
                {!isStudent && <th className="px-5 py-3">Student</th>}
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Dates</th>
                <th className="px-5 py-3">Reason & Remarks</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((lv) => (
                <tr key={lv._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {!isStudent && (
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{lv.student?.fullName}</p>
                      <p className="text-xs text-slate-500">{lv.student?.usn}</p>
                    </td>
                  )}
                  <td className="px-5 py-3.5 capitalize">{lv.leaveType}</td>
                  <td className="px-5 py-3.5 text-xs">
                    {new Date(lv.fromDate).toLocaleDateString()} – {new Date(lv.toDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 max-w-xs">
                    <p className="truncate">{lv.reason}</p>
                    {lv.remarks && (
                      <p className="text-xs text-slate-400 inline-flex items-center gap-1 mt-0.5">
                        <MessageSquare className="w-3 h-3" /> {lv.remarks}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={lv.status} /></td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    {canReview && lv.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget(lv);
                            setReviewStatus('approved');
                            setRemarks('');
                          }}
                          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 cursor-pointer"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget(lv);
                            setReviewStatus('rejected');
                            setRemarks('');
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {isStudent && lv.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(lv._id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="Cancel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No leave requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} title="Apply for Leave" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleApply} className="space-y-4">
          <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            <option value="personal">Personal</option>
            <option value="medical">Medical</option>
            <option value="academic">Academic / Event</option>
            <option value="duty">On Duty</option>
          </select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">From Date</label>
              <input type="date" required value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">To Date</label>
              <input type="date" required value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
          </div>
          <textarea required rows={3} placeholder="Reason for leave..." value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Submit Application
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(reviewTarget)}
        title={`${reviewStatus === 'approved' ? 'Approve' : 'Reject'} Leave Request`}
        onClose={() => setReviewTarget(null)}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Student: <strong>{reviewTarget?.student?.fullName}</strong> ({reviewTarget?.student?.usn})
          </p>
          <textarea
            rows={3}
            placeholder="Optional remarks..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <button
            type="submit"
            className={`w-full py-2.5 rounded-xl text-white text-sm font-medium cursor-pointer ${
              reviewStatus === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            Confirm {reviewStatus === 'approved' ? 'Approval' : 'Rejection'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
