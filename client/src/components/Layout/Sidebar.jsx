import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import {
  HiOutlineHome, HiOutlineBookOpen, HiOutlineUserGroup,
  HiOutlineCalendarDays, HiOutlineDocumentText, HiOutlineCog6Tooth,
  HiOutlineArrowRightOnRectangle,
} from 'react-icons/hi2';

const links = [
  { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
  { to: '/books', icon: HiOutlineBookOpen, label: 'Books' },
  { to: '/members', icon: HiOutlineUserGroup, label: 'Members' },
  { to: '/loans', icon: HiOutlineCalendarDays, label: 'Loans' },
  { to: '/report', icon: HiOutlineDocumentText, label: 'Report' },
  { to: '/settings', icon: HiOutlineCog6Tooth, label: 'Settings' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { logout } = useAuth();

  return (
    <div
      className={`fixed left-0 top-0 h-full bg-surface border-r-2 border-border transition-all duration-500 z-50 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-center h-20 border-b-2 border-border">
        <span className="font-display font-bold text-xl tracking-tight text-primary">
          {collapsed ? 'L' : 'LIBRARY-N'}
        </span>
      </div>

      <nav className="flex-1 py-6">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-4 px-6 py-4 text-text-muted transition-all duration-300 border-l-4 relative group ${
                isActive
                  ? 'text-primary bg-primary/5 border-l-primary'
                  : 'border-l-transparent hover:text-text-primary hover:bg-white/5 hover:border-l-primary/50'
              }`
            }
          >
            <Icon className="text-xl min-w-5 transition-transform duration-300 group-hover:scale-110" />
            {!collapsed && (
              <span className="font-display font-medium text-sm tracking-wide uppercase">{label}</span>
            )}
            {collapsed && (
              <div className="absolute left-full ml-2 px-3 py-1.5 bg-primary text-base text-sm font-display font-bold whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                {label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t-2 border-border p-4">
        <button
          onClick={logout}
          className="flex items-center gap-4 text-text-muted hover:text-secondary transition-all duration-300 w-full px-2 py-3 group"
        >
          <HiOutlineArrowRightOnRectangle className="text-xl transition-transform duration-300 group-hover:scale-110" />
          {!collapsed && <span className="font-display font-medium text-sm uppercase">Logout</span>}
        </button>
      </div>
    </div>
  );
}
