import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCircle,
  ClipboardCheck,
  CalendarDays,
  CreditCard,
  Award,
  Trophy,
  UserCheck,
  FileText,
  Megaphone,
  GraduationCap,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user, profile } = useAuth();
  const role = user?.role;

  const sections = [
    {
      title: 'Overview',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['student', 'faculty', 'admin'] },
        {
          to: '/students',
          label: role === 'student' ? 'My Profile' : 'Students Directory',
          icon: role === 'student' ? UserCircle : Users,
          roles: ['student', 'faculty', 'admin'],
        },
      ],
    },
    {
      title: 'Academics',
      items: [
        { to: '/attendance', label: 'Attendance', icon: ClipboardCheck, roles: ['student', 'faculty', 'admin'] },
        { to: '/timetable', label: 'Timetable', icon: CalendarDays, roles: ['student', 'faculty', 'admin'] },
        { to: '/results', label: 'Results & Marks', icon: Award, roles: ['student', 'faculty', 'admin'] },
        { to: '/fees', label: 'Fees & Payments', icon: CreditCard, roles: ['student', 'admin'] },
      ],
    },
    {
      title: 'Campus & Support',
      items: [
        { to: '/activities', label: 'Activities & Docs', icon: Trophy, roles: ['student', 'faculty', 'admin'] },
        { to: '/mentors', label: 'Mentor Portal', icon: UserCheck, roles: ['student', 'faculty', 'admin'] },
        { to: '/leaves', label: 'Leave Requests', icon: FileText, roles: ['student', 'faculty', 'admin'] },
        { to: '/announcements', label: 'Notices & Calendar', icon: Megaphone, roles: ['student', 'faculty', 'admin'] },
      ],
    },
  ];

  const displayName = profile?.fullName || user?.email?.split('@')[0] || 'User';

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white shadow-sm shadow-indigo-500/25">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base">
                Student360
              </span>
              <p className="text-[10px] uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-semibold">
                {role} ERP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {sections.map((section) => {
            const visibleItems = section.items.filter((item) => item.roles.includes(role));
            if (visibleItems.length === 0) return null;
            return (
              <div key={section.title}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                            isActive
                              ? 'bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-indigo-600 dark:bg-indigo-400" />
                            )}
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Compact User Card Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <img
              src={
                profile?.profilePhoto ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`
              }
              alt={displayName}
              className="h-8 w-8 rounded-full object-cover bg-indigo-100"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {profile?.usn || user?.email}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
