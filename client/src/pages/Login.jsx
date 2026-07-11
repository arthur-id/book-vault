import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Canvas, useFrame } from '@react-three/fiber';
import ThemeToggle from '../components/UI/ThemeToggle.jsx';

function GeometricShape() {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = clock.getElapsedTime() * 0.3;
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.5;
    }
  });

  return (
    <mesh ref={meshRef}>
      <octahedronGeometry args={[1.2, 0]} />
      <meshStandardMaterial color="#f59e0b" wireframe transparent opacity={0.2} />
    </mesh>
  );
}

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (form.password !== form.confirmPassword) {
          setError('Password tidak cocok.');
          setLoading(false);
          return;
        }
        await register(form.username, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base flex relative">
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      {/* Left - 3D */}
      <div className="hidden lg:flex w-1/2 bg-surface border-r-2 border-border items-center justify-center relative overflow-hidden">
        <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <GeometricShape />
        </Canvas>
        <div className="absolute bottom-12 text-center">
          <span className="font-display font-bold text-4xl text-primary">LIBRARY-N</span>
          <p className="font-mono text-xs text-text-muted mt-2 uppercase tracking-widest">Sistem Manajemen Perpustakaan</p>
        </div>
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          {/* Toggle */}
          <div className="flex mb-8 border-2 border-border">
            <button
              onClick={() => { setIsSignUp(false); setError(''); }}
              className={`flex-1 py-3 font-display font-bold text-sm uppercase tracking-wider transition-all duration-200 ${
                !isSignUp ? 'bg-primary text-base' : 'bg-surface text-text-muted hover:text-text-primary'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(''); }}
              className={`flex-1 py-3 font-display font-bold text-sm uppercase tracking-wider transition-all duration-200 ${
                isSignUp ? 'bg-primary text-base' : 'bg-surface text-text-muted hover:text-text-primary'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="font-display font-bold text-3xl text-text-primary mb-2">
              {isSignUp ? 'Buat Akun' : 'Masuk'}
            </h2>

            {error && (
              <div className="border-2 border-secondary bg-secondary/10 px-4 py-3">
                <p className="font-mono text-sm text-secondary">{error}</p>
              </div>
            )}

            {isSignUp && (
              <div>
                <label className="block font-mono text-xs text-text-muted uppercase tracking-wider mb-2">Username</label>
                <input
                  type="text" required value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="brutal-input"
                  placeholder="username"
                />
              </div>
            )}

            <div>
              <label className="block font-mono text-xs text-text-muted uppercase tracking-wider mb-2">Email</label>
              <input
                type="email" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="brutal-input"
                placeholder="admin@library.com"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-text-muted uppercase tracking-wider mb-2">Password</label>
              <input
                type="password" required value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="brutal-input"
                placeholder="••••••••"
              />
            </div>

            {isSignUp && (
              <div>
                <label className="block font-mono text-xs text-text-muted uppercase tracking-wider mb-2">Konfirmasi Password</label>
                <input
                  type="password" required value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="brutal-input"
                  placeholder="••••••••"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="brutal-btn bg-primary text-base border-primary w-full hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Mohon tunggu...' : (isSignUp ? 'Daftar' : 'Masuk')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
