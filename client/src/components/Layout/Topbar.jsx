import { HiOutlineBars3, HiOutlineBell } from 'react-icons/hi2';
import { useAuth } from '../../contexts/AuthContext.jsx';
import ThemeToggle from '../UI/ThemeToggle.jsx';

export default function Topbar({ onToggleSidebar }) {
  const { user } = useAuth();

  return (
    <header className="flex items-center justify-between px-8 py-4 bg-surface border-b-2 sticky top-0 z-40 animate-slide-up" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center gap-6">
        <button
          onClick={onToggleSidebar}
          className="w-10 h-10 flex items-center justify-center border-2 text-text-primary hover:border-primary hover:text-primary transition-all duration-300"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <HiOutlineBars3 className="text-xl" />
        </button>
        <div>
          <h1 className="font-display font-bold text-lg text-text-primary">
            Welcome, <span className="text-primary">{user?.username || 'Admin'}</span>
          </h1>
          <p className="font-mono text-xs text-text-muted tracking-wide uppercase">Manage your library with ease</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <button className="relative w-10 h-10 flex items-center justify-center border-2 text-text-muted hover:border-secondary hover:text-secondary transition-all duration-300" style={{ borderColor: 'var(--color-border)' }}>
          <HiOutlineBell className="text-xl" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-secondary border-2" style={{ borderColor: 'var(--color-base)' }}></span>
        </button>
      </div>
    </header>
  );
}
