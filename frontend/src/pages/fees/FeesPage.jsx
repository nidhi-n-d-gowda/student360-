import { useEffect, useState } from 'react';
import { CreditCard, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { feeService } from '../../api/moduleServices';
import { getAllStudents } from '../../api/studentService';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function FeesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const [createForm, setCreateForm] = useState({
    student: '',
    academicYear: '2025-2026',
    semester: 5,
    totalFee: 95000,
    dueDate: '2026-12-30',
  });

  const loadFees = async () => {
    setLoading(true);
    try {
      const res = await feeService.getAll(statusFilter ? { status: statusFilter } : {});
      setFees(res.data || []);
      if (isAdmin) {
        const stuRes = await getAllStudents({ limit: 50 });
        const list = stuRes.data || [];
        setStudents(list);
        if (list.length > 0) {
          setCreateForm((f) => ({ ...f, student: f.student || list[0]._id }));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFees();
  }, [statusFilter]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await feeService.recordPayment(payTarget._id, {
        amount: Number(payAmount),
        method: payMethod,
      });
      setPayTarget(null);
      setPayAmount('');
      setFeedback('Payment recorded successfully.');
      loadFees();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Payment failed.');
    }
  };

  const handleCreateFee = async (e) => {
    e.preventDefault();
    try {
      await feeService.create({
        ...createForm,
        semester: Number(createForm.semester),
        totalFee: Number(createForm.totalFee),
      });
      setCreateOpen(false);
      setFeedback('Fee record created.');
      loadFees();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to create fee record.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await feeService.remove(deleteTarget._id);
    setDeleteTarget(null);
    loadFees();
  };

  if (loading) return <Loader text="Loading fee details..." />;

  const totals = fees.reduce(
    (acc, f) => ({
      total: acc.total + f.totalFee,
      paid: acc.paid + f.paidFee,
      pending: acc.pending + f.pendingFee,
    }),
    { total: 0, paid: 0, pending: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fee Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Fee summary, due dates, payment status, and transaction history
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Assign Fee
          </button>
        )}
      </div>

      {feedback && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-sm">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Fees</p>
          <p className="mt-1 text-2xl font-extrabold">₹{totals.total.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Paid Fees</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">₹{totals.paid.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Fees</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">₹{totals.pending.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'paid', 'partial', 'pending', 'overdue'].map((st) => (
          <button
            key={st || 'all'}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
              statusFilter === st
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {st || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {fees.map((fee) => (
          <div
            key={fee._id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    {fee.student?.fullName ? `${fee.student.fullName} (${fee.student.usn}) — ` : ''}
                    Semester {fee.semester} ({fee.academicYear})
                  </h2>
                  <StatusBadge status={fee.status} />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Due Date: {new Date(fee.dueDate).toLocaleDateString()} • Total: ₹{fee.totalFee.toLocaleString('en-IN')} • Pending: ₹{fee.pendingFee.toLocaleString('en-IN')}
                </p>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-2">
                  {fee.pendingFee > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayTarget(fee);
                        setPayAmount(String(fee.pendingFee));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Record Payment
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(fee)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {fee.paymentHistory?.length > 0 && (
              <div className="overflow-x-auto border-t border-slate-100 dark:border-slate-800 pt-3">
                <p className="text-xs font-semibold text-slate-500 mb-2">Payment History</p>
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400">
                    <tr>
                      <th className="py-1.5">Transaction ID</th>
                      <th className="py-1.5">Date</th>
                      <th className="py-1.5">Method</th>
                      <th className="py-1.5">Remarks</th>
                      <th className="py-1.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {fee.paymentHistory.map((p, idx) => (
                      <tr key={idx}>
                        <td className="py-2 font-mono">{p.transactionId}</td>
                        <td className="py-2">{new Date(p.paymentDate).toLocaleDateString()}</td>
                        <td className="py-2">{p.method}</td>
                        <td className="py-2 text-slate-500">{p.remarks || '—'}</td>
                        <td className="py-2 text-right font-semibold text-emerald-600">
                          ₹{p.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
        {fees.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-10">No fee records found.</p>
        )}
      </div>

      <Modal isOpen={Boolean(payTarget)} title="Record Fee Payment" onClose={() => setPayTarget(null)}>
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Amount (Max ₹{payTarget?.pendingFee})</label>
            <input type="number" min="1" max={payTarget?.pendingFee} required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Payment Method</label>
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              <option value="UPI">UPI</option>
              <option value="NetBanking">NetBanking</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Confirm Payment
          </button>
        </form>
      </Modal>

      <Modal isOpen={createOpen} title="Assign Semester Fee" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreateFee} className="space-y-4">
          <select required value={createForm.student} onChange={(e) => setCreateForm({ ...createForm, student: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            {students.map((s) => (
              <option key={s._id} value={s._id}>{s.fullName} ({s.usn})</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Academic Year" value={createForm.academicYear} onChange={(e) => setCreateForm({ ...createForm, academicYear: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <input type="number" min="1" max="8" required value={createForm.semester} onChange={(e) => setCreateForm({ ...createForm, semester: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="1" required placeholder="Total Fee" value={createForm.totalFee} onChange={(e) => setCreateForm({ ...createForm, totalFee: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <input type="date" required value={createForm.dueDate} onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium cursor-pointer">
            Create Fee Record
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Fee Record"
        message="Delete this fee record?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
