import { Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import ThemeToggle from '../components/UI/ThemeToggle.jsx';
import Particles from '../components/Three/Particles.jsx';

export default function Onboarding() {
  return (
    <div className="min-h-screen bg-base flex flex-col lg:flex-row relative">
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      {/* Left - 3D Section */}
      <div className="relative lg:w-1/2 h-[50vh] lg:h-screen bg-surface border-b-2 lg:border-b-0 lg:border-r-2 border-border overflow-hidden">
        <Canvas camera={{ position: [0, 0, 4], fov: 60 }}>
          <ambientLight intensity={0.5} />
          <Particles count={100} spread={4} opacity={0.25} />
        </Canvas>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
          <span className="font-display font-bold text-3xl text-primary tracking-tight">BookVault</span>
          <p className="font-mono text-xs text-text-muted mt-1 uppercase tracking-widest">Sistem Manajemen Perpustakaan Modern</p>
        </div>
      </div>

      {/* Right - Content */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16 relative">
        <div className="max-w-lg w-full animate-slide-up">
          <div className="lg:hidden text-center mb-8">
            <span className="font-display font-bold text-4xl text-primary">BookVault</span>
          </div>

          <h2 className="font-display font-bold text-4xl lg:text-5xl text-text-primary leading-tight mb-6">
            Kelola<br />
            <span className="text-primary">Perpustakaan</span><br />
            Anda
          </h2>

          <p className="font-mono text-text-muted text-sm leading-relaxed mb-8 border-l-2 border-primary pl-4">
            Platform manajemen perpustakaan yang modern, cepat, dan mudah digunakan.
            Kelola buku, anggota, peminjaman, dan laporan dalam satu tempat.
          </p>

          <Link
            to="/login"
            className="brutal-btn bg-primary text-base border-primary text-center inline-block hover:bg-primary/90"
          >
            Mulai Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}
