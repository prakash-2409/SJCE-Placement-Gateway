import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineClipboardDocumentCheck,
  HiOutlineDocumentArrowUp,
  HiOutlineListBullet,
  HiOutlineClock,
  HiOutlineShieldCheck,
  HiOutlineTableCells,
  HiOutlineAcademicCap,
  HiOutlineArrowRightOnRectangle,
  HiOutlineChartBar,
  HiOutlineDocumentText,
} from 'react-icons/hi2';

const adminLinks = [
  { to: '/admin', icon: HiOutlineHome, label: 'Dashboard', end: true },
  { to: '/admin/queue', icon: HiOutlineClipboardDocumentCheck, label: 'Verification Queue' },
  { to: '/admin/import', icon: HiOutlineDocumentArrowUp, label: 'Import Students' },
  { to: '/admin/shortlist', icon: HiOutlineListBullet, label: 'Shortlist' },
  { to: '/admin/audit-logs', icon: HiOutlineShieldCheck, label: 'Audit Logs' },
  { to: '/admin/deadlines', icon: HiOutlineClock, label: 'Manage Deadlines' },
];

const studentLinks = [
  { to: '/student', icon: HiOutlineHome, label: 'Dashboard', end: true },
  { to: '/student/checkpoints', icon: HiOutlineTableCells, label: 'Checkpoints' },
  { to: '/student/submissions', icon: HiOutlineDocumentText, label: 'My Submissions' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const links = isAdmin ? adminLinks : studentLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface-50 flex">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 w-64 h-screen bg-white border-r border-surface-200 flex flex-col z-40">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-surface-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <HiOutlineAcademicCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-surface-900 leading-tight">SJCE Placement</h1>
              <p className="text-[10px] font-medium text-surface-400 uppercase tracking-wider">Gateway Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 shadow-sm'
                    : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                }`
              }
            >
              <link.icon className="w-5 h-5 flex-shrink-0" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-surface-200">
          <div className="px-3 py-3 rounded-xl bg-surface-50 mb-2">
            <p className="text-sm font-semibold text-surface-900 truncate">{user?.name}</p>
            <p className="text-xs text-surface-500">{user?.rollNo} · {user?.department}</p>
            <p className="text-[10px] mt-1 font-semibold uppercase tracking-wider text-primary-600">
              {isAdmin ? 'Administrator' : 'Student'} · Batch {user?.batch || 2028}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
