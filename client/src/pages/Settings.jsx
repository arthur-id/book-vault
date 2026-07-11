import { useAuth } from '../contexts/AuthContext.jsx';
import { HiOutlineUserCircle, HiOutlineShieldCheck } from 'react-icons/hi2';

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl">
      <h2 className="font-display font-bold text-2xl text-text-primary mb-6 animate-slide-up">
        <span className="text-primary">&gt;</span> PENGATURAN
      </h2>

      <div className="brutal-card mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-5 mb-6">
          <div className="w-16 h-16 border-2 border-primary flex items-center justify-center">
            <HiOutlineUserCircle className="text-3xl text-primary" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-text-primary">{user?.username || 'User'}</h3>
            <p className="font-mono text-sm text-text-muted">{user?.email}</p>
            <span className="inline-block mt-2 font-mono text-xs text-primary border border-primary px-2 py-1 uppercase">
              {user?.role}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <HiOutlineShieldCheck className="text-lg text-text-muted" />
              <div>
                <p className="font-mono text-sm font-bold text-text-primary uppercase">Role</p>
                <p className="font-mono text-xs text-text-muted">Anda login sebagai {user?.role}</p>
              </div>
            </div>
            <span className="font-mono text-sm text-primary uppercase font-bold border border-primary px-3 py-1">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="brutal-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <h3 className="font-display font-bold text-base text-primary uppercase tracking-wider mb-4">
          &gt; Informasi Sistem
        </h3>
        <div className="space-y-3">
          {[
            ['Aplikasi', 'Library-N v2.0'],
            ['Frontend', 'React + Vite + Tailwind'],
            ['Backend', 'Node.js + Express'],
            ['Database', 'MySQL'],
            ['3D Engine', 'Three.js (React Three Fiber)'],
          ].map(([label, value], i) => (
            <div key={i} className="flex justify-between py-3 border-b border-border last:border-0">
              <span className="font-mono text-xs text-text-muted uppercase tracking-wider">{label}</span>
              <span className="font-mono text-sm text-text-primary font-bold">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
