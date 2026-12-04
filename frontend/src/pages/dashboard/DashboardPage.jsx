import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Calendar,
  ClipboardCheck,
  CreditCard,
  FileText,
  Users,
  Megaphone,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { getAllStudents } from '../../api/studentService';
import {
  announcementService,
  attendanceService,
  feeService,
  leaveService,
  resultService,
  timetableService,
} from '../../api/moduleServices';
import Loader from '../../components/common/Loader';

function StatCard({ title, value, subtitle, icon: Icon, accent = 'indigo' }) {
  const styles = {
    indigo: {
      badge: 'bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400 dark:ring-indigo-900/60',
      bar: 'bg-indigo-600',
    },
    emerald: {
      badge: 'bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-900/60',
      bar: 'bg-emerald-500',
    },
    amber: {
      badge: 'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-950/60 dark:text-amber-400 dark:ring-amber-900/60',
      bar: 'bg-amber-500',
    },
    rose: {
      badge: 'bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-950/60 dark:text-rose-400 dark:ring-rose-900/60',
      bar: 'bg-rose-500',
    },
  }[accent];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className={`absolute top-0 left-0 right-0 h-1 ${styles.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-xl ring-1 ${styles.badge}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0f172a',
  border: 'none',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [results, setResults] = useState([]);
  const [fees, setFees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [annRes, leaveRes] = await Promise.all([
          announcementService.getAll(),
          leaveService.getAll(),
        ]);
        setAnnouncements(annRes.data || []);
        setLeaves(leaveRes.data || []);

        if (user?.role === 'student' && profile?._id) {
          const [attRes, resData, feeRes, ttRes] = await Promise.all([
            attendanceService.getSummary(profile._id),
            resultService.getAll(),
            feeService.getAll(),
            timetableService.getAll({
              department: profile.department,
              semester: profile.semester,
              section: profile.section,
            }),
          ]);
          setAttendanceSummary(attRes.data);
          setResults(resData.data || []);
          setFees(feeRes.data || []);
          setTimetable(ttRes.data || []);
        } else {
          const stuRes = await getAllStudents({ limit: 20 });
          setStudents(stuRes.data || []);
        }
      } catch {
        // Handled cleanly
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user?.role, profile?._id]);

  if (loading) return <Loader text="Loading dashboard insights..." />;

  const latestResult = results[results.length - 1];
  const pendingFeesTotal = fees.reduce((acc, f) => acc + (f.pendingFee || 0), 0);
  const pendingLeavesCount = leaves.filter((l) => l.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-slate-900 p-6 sm:p-7 text-white shadow-lg shadow-indigo-600/15 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-semibold uppercase tracking-wider mb-2">
            {user?.role === 'student'
              ? `${profile?.department || ''} • Semester ${profile?.semester || ''} (${profile?.academicYear || '2025-2026'})`
              : `${user?.role} workspace`}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {profile?.fullName || user?.email?.split('@')[0]}
          </h1>
          <p className="text-sm text-indigo-100/85 mt-1">
            {user?.role === 'student'
              ? `USN: ${profile?.usn || ''} • Section ${profile?.section || 'A'}`
              : 'Monitor student progress, attendance, leave approvals, and campus updates.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user?.role === 'student' ? (
            <>
              <Link
                to="/timetable"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold backdrop-blur transition"
              >
                View Timetable <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/leaves"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-semibold shadow-xs transition"
              >
                Apply Leave
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/attendance"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold backdrop-blur transition"
              >
                Mark Attendance <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/students"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-semibold shadow-xs transition"
              >
                Manage Students
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Low Attendance Warning */}
      {user?.role === 'student' && attendanceSummary?.belowRequirement && (
        <div className="flex items-center gap-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-5 py-4 text-rose-800 dark:text-rose-200">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div className="text-sm">
            <span className="font-semibold">Attendance Warning:</span> Your overall attendance is{' '}
            <span className="font-bold">{attendanceSummary.overallPercentage}%</span>, which is below the
            college minimum requirement of {attendanceSummary.minRequiredPercentage}%.
          </div>
        </div>
      )}

      {/* KPI Cards */}
      {user?.role === 'student' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Overall Attendance"
            value={`${attendanceSummary?.overallPercentage ?? 0}%`}
            subtitle={`${attendanceSummary?.presentClasses ?? 0}/${attendanceSummary?.totalClasses ?? 0} classes attended`}
            icon={ClipboardCheck}
            accent={attendanceSummary?.belowRequirement ? 'rose' : 'emerald'}
          />
          <StatCard
            title="Current CGPA"
            value={latestResult?.cgpa ?? '—'}
            subtitle={`Latest SGPA: ${latestResult?.sgpa ?? '—'}`}
            icon={Award}
            accent="indigo"
          />
          <StatCard
            title="Pending Fees"
            value={`₹${pendingFeesTotal.toLocaleString('en-IN')}`}
            subtitle={pendingFeesTotal === 0 ? 'All dues cleared' : 'Payment pending'}
            icon={CreditCard}
            accent={pendingFeesTotal > 0 ? 'amber' : 'emerald'}
          />
          <StatCard
            title="Leave Requests"
            value={leaves.length}
            subtitle={`${pendingLeavesCount} pending approval`}
            icon={FileText}
            accent="indigo"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Students"
            value={students.length}
            subtitle="Active enrolled students"
            icon={Users}
            accent="indigo"
          />
          <StatCard
            title="Avg Attendance"
            value={
              students.length
                ? `${Math.round(
                    (students.reduce((a, s) => a + (s.attendancePercentage || 0), 0) / students.length) * 10
                  ) / 10}%`
                : '0%'
            }
            subtitle="Across tracked classes"
            icon={ClipboardCheck}
            accent="emerald"
          />
          <StatCard
            title="Pending Leaves"
            value={pendingLeavesCount}
            subtitle="Awaiting review"
            icon={FileText}
            accent="amber"
          />
          <StatCard
            title="Active Notices"
            value={announcements.length}
            subtitle="Announcements & events"
            icon={Megaphone}
            accent="indigo"
          />
        </div>
      )}

      {/* Charts + Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {user?.role === 'student' ? 'Subject-wise Attendance (%)' : 'Student Attendance Overview'}
            </h2>
            <span className="text-xs text-slate-400">Live MongoDB Data</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {user?.role === 'student' ? (
                <BarChart data={attendanceSummary?.subjectWise || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} />
                  <XAxis dataKey="subjectCode" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="percentage" name="Attendance %" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={students}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} />
                  <XAxis dataKey="usn" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Area
                    type="monotone"
                    dataKey="attendancePercentage"
                    name="Attendance %"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fill="#6366f1"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Latest Notices</h2>
            <Link to="/announcements" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {announcements.slice(0, 4).map((ann) => (
              <div
                key={ann._id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    {ann.category.replace('_', ' ')}
                  </span>
                  {ann.eventDate && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Calendar className="w-3 h-3" />
                      {new Date(ann.eventDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{ann.title}</p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{ann.message}</p>
              </div>
            ))}
            {announcements.length === 0 && (
              <p className="text-sm text-slate-400">No announcements posted yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Student Bottom Row: SGPA Trend + Weekly Classes Preview */}
      {user?.role === 'student' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {results.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                Semester Performance (SGPA & CGPA)
              </h2>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={results.map((r) => ({ name: `Sem ${r.semester}`, sgpa: r.sgpa, cgpa: r.cgpa }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 10]} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Area type="monotone" dataKey="sgpa" name="SGPA" stroke="#10b981" strokeWidth={2} fill="#10b981" fillOpacity={0.18} />
                    <Area type="monotone" dataKey="cgpa" name="CGPA" stroke="#4f46e5" strokeWidth={2} fill="#4f46e5" fillOpacity={0.14} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Classes</h2>
              <Link to="/timetable" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                Full schedule
              </Link>
            </div>
            <div className="space-y-2.5">
              {timetable.slice(0, 4).map((slot) => (
                <div
                  key={slot._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                >
                  <div>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {slot.dayOfWeek} • {slot.subjectCode}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{slot.subjectName}</p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p className="inline-flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {slot.startTime}
                    </p>
                    <p className="text-[11px] text-slate-400">{slot.classroom}</p>
                  </div>
                </div>
              ))}
              {timetable.length === 0 && (
                <p className="text-sm text-slate-400">No classes scheduled.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
