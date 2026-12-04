import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getAllStudents,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
} from '../../api/studentService';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_FORM = {
  fullName: '',
  usn: '',
  email: '',
  phone: '',
  dob: '',
  department: 'CSE',
  semester: 5,
  section: 'A',
  address: '',
  academicYear: '2025-2026',
  profilePhoto: '',
};

export default function StudentsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, currentPage: 1, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [sort, setSort] = useState('fullName');
  const [page, setPage] = useState(1);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [viewStudent, setViewStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await getAllStudents({
        page,
        limit: 10,
        ...(search && { search }),
        ...(department && { department }),
        ...(semester && { semester }),
        sort,
      });
      setStudents(res.data || []);
      setPagination(res.pagination || { totalRecords: 0, currentPage: 1, totalPages: 1, limit: 10 });
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to load students' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isStudent) {
      fetchStudents();
    } else {
      setLoading(false);
    }
  }, [page, department, semester, sort, isStudent]);

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setFormData(EMPTY_FORM);
    setFormOpen(true);
  };

  const handleOpenEdit = (stu) => {
    setEditingStudent(stu);
    setFormData({
      fullName: stu.fullName || '',
      usn: stu.usn || '',
      email: stu.email || '',
      phone: stu.phone || '',
      dob: stu.dob ? stu.dob.slice(0, 10) : '',
      department: stu.department || 'CSE',
      semester: stu.semester || 5,
      section: stu.section || 'A',
      address: stu.address || '',
      academicYear: stu.academicYear || '2025-2026',
      profilePhoto: stu.profilePhoto || '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      if (isStudent && editingStudent) {
        await patchStudent(editingStudent._id, {
          phone: formData.phone,
          address: formData.address,
          profilePhoto: formData.profilePhoto,
        });
        await refreshProfile();
        setFeedback({ type: 'success', message: 'Profile updated successfully.' });
      } else if (editingStudent) {
        await updateStudent(editingStudent._id, { ...formData, semester: Number(formData.semester) });
        setFeedback({ type: 'success', message: 'Student updated successfully.' });
        fetchStudents();
      } else {
        await createStudent({ ...formData, semester: Number(formData.semester) });
        setFeedback({ type: 'success', message: 'Student created successfully.' });
        fetchStudents();
      }
      setFormOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Operation failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteStudent(deleteTarget._id);
      setFeedback({ type: 'success', message: `Deleted ${deleteTarget.fullName}.` });
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Delete failed.' });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader />;

  // Student Self-Profile View
  if (isStudent && profile) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Student Profile</h1>
          <button
            type="button"
            onClick={() => handleOpenEdit(profile)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
            Edit Contact Info
          </button>
        </div>

        {feedback.message && (
          <div
            className={`px-4 py-3 rounded-xl text-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-slate-200 dark:border-slate-800">
            <img
              src={profile.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile.fullName)}`}
              alt={profile.fullName}
              className="w-20 h-20 rounded-2xl object-cover bg-indigo-100"
            />
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{profile.fullName}</h2>
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{profile.usn}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {profile.department} • Semester {profile.semester} (Section {profile.section}) • {profile.academicYear}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-6 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="font-medium">{profile.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-medium">{profile.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Date of Birth</p>
                <p className="font-medium">{profile.dob ? new Date(profile.dob).toLocaleDateString() : '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Address</p>
                <p className="font-medium">{profile.address || 'Not provided'}</p>
              </div>
            </div>
          </div>

          {profile.documents?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                Documents & Certificates
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profile.documents.map((doc) => (
                  <a
                    key={doc._id}
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 flex items-center justify-between text-sm"
                  >
                    <span className="font-medium">{doc.title}</span>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400">Open</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <Modal isOpen={formOpen} title="Update Contact Details" onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Phone</label>
              <input
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Address</label>
              <input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </Modal>
      </div>
    );
  }

  // Admin / Faculty Student Directory
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Students Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage, search, filter, and inspect student academic profiles
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        )}
      </div>

      {feedback.message && (
        <div
          className={`px-4 py-3 rounded-xl text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="lg:col-span-2 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchStudents()}
              placeholder="Search name or USN..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setPage(1);
              fetchStudents();
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-medium cursor-pointer"
          >
            Search
          </button>
        </div>

        <select
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="">All Departments</option>
          <option value="CSE">CSE</option>
          <option value="ISE">ISE</option>
          <option value="ECE">ECE</option>
          <option value="ME">ME</option>
        </select>

        <select
          value={semester}
          onChange={(e) => {
            setSemester(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>Semester {s}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="fullName">Sort: Name (A-Z)</option>
          <option value="-attendance">Sort: Attendance (High-Low)</option>
          <option value="-marks">Sort: CGPA (High-Low)</option>
          <option value="usn">Sort: USN</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">USN</th>
                <th className="px-5 py-3.5">Dept / Sem</th>
                <th className="px-5 py-3.5">Attendance</th>
                <th className="px-5 py-3.5">CGPA</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {students.map((stu) => (
                <tr key={stu._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={stu.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(stu.fullName)}`}
                        alt={stu.fullName}
                        className="w-9 h-9 rounded-full bg-indigo-100 object-cover"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{stu.fullName}</p>
                        <p className="text-xs text-slate-500">{stu.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">{stu.usn}</td>
                  <td className="px-5 py-3.5">
                    {stu.department} • Sem {stu.semester} ({stu.section})
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            stu.attendancePercentage < 75 ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, stu.attendancePercentage ?? 0)}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          stu.attendancePercentage < 75 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {stu.attendancePercentage ?? 0}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{stu.cgpa ?? 0}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setViewStudent(stu)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title="View Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(stu)}
                            className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(stu)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No students matched your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
          <span>
            Showing page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalRecords} records)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={formOpen}
        title={editingStudent ? 'Edit Student' : 'Add New Student'}
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Full Name</label>
            <input required value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">USN</label>
            <input required value={formData.usn} onChange={(e) => setFormData({ ...formData, usn: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Phone</label>
            <input required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Department</label>
            <input required value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium mb-1">Semester</label>
              <input type="number" min="1" max="8" required value={formData.semester} onChange={(e) => setFormData({ ...formData, semester: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Section</label>
              <input required value={formData.section} onChange={(e) => setFormData({ ...formData, section: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Address</label>
            <input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            {saving ? 'Saving...' : editingStudent ? 'Update Student' : 'Create Student'}
          </button>
        </form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        isOpen={Boolean(viewStudent)}
        title="Student Profile Details"
        onClose={() => setViewStudent(null)}
      >
        {viewStudent && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4">
              <img
                src={viewStudent.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(viewStudent.fullName)}`}
                alt={viewStudent.fullName}
                className="w-16 h-16 rounded-2xl object-cover"
              />
              <div>
                <h4 className="text-lg font-bold">{viewStudent.fullName}</h4>
                <p className="text-indigo-600 dark:text-indigo-400 font-mono text-xs">{viewStudent.usn}</p>
                <p className="text-xs text-slate-500">{viewStudent.department} • Sem {viewStudent.semester} ({viewStudent.section})</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p><span className="text-slate-400 block text-xs">Email</span>{viewStudent.email}</p>
              <p><span className="text-slate-400 block text-xs">Phone</span>{viewStudent.phone}</p>
              <p><span className="text-slate-400 block text-xs">Attendance</span>{viewStudent.attendancePercentage}%</p>
              <p><span className="text-slate-400 block text-xs">CGPA</span>{viewStudent.cgpa}</p>
              <p className="col-span-2"><span className="text-slate-400 block text-xs">Address</span>{viewStudent.address || '—'}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Student"
        message={`Are you sure you want to permanently delete ${deleteTarget?.fullName} (${deleteTarget?.usn})?`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
