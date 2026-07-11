import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import ThemeToggle from '../components/UI/ThemeToggle.jsx';

function RotatingBook() {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.5;
      groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.2, 1.6, 0.2]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.11]}>
        <boxGeometry args={[1, 1.4, 0.02]} />
        <meshStandardMaterial color="#fafafa" />
      </mesh>
      {[...Array(4)].map((_, i) => (
        <mesh key={i} position={[-0.35 + i * 0.23, 0.1, 0.12]}>
          <boxGeometry args={[0.15, 0.008, 0.01]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
      ))}
      <mesh position={[0, -0.65, 0]}>
        <boxGeometry args={[1.3, 0.06, 0.22]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
    </group>
  );
}

export default function Onboarding() {
  return (
    <div className="min-h-screen bg-base flex flex-col lg:flex-row relative">
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      {/* Left - 3D Section */}
      <div className="relative lg:w-1/2 h-[50vh] lg:h-screen bg-surface border-b-2 lg:border-b-0 lg:border-r-2 border-border overflow-hidden">
        <Canvas camera={{ position: [0, 0, 3.5], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[2, 3, 2]} intensity={0.8} />
          <directionalLight position={[-2, -1, -1]} intensity={0.3} color="#f59e0b" />
          <RotatingBook />
        </Canvas>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
          <span className="font-display font-bold text-3xl text-primary tracking-tight">LIBRARY-N</span>
          <p className="font-mono text-xs text-text-muted mt-1 uppercase tracking-widest">Sistem Manajemen Perpustakaan Modern</p>
        </div>
      </div>

      {/* Right - Content */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16 relative">
        <div className="max-w-lg w-full animate-slide-up">
          <div className="lg:hidden text-center mb-8">
            <span className="font-display font-bold text-4xl text-primary">LIBRARY-N</span>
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

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/login"
              className="brutal-btn bg-primary text-base border-primary text-center inline-block hover:bg-primary/90"
            >
              Mulai Sekarang
            </Link>
            <div className="brutal-card p-4 flex-1">
              <p className="font-mono text-xs text-text-muted">
                <span className="text-primary font-bold">&gt;</span> Login: admin@library.com
              </p>
              <p className="font-mono text-xs text-text-muted mt-1">
                <span className="text-primary font-bold">&gt;</span> Pass: admin123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
