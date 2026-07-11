import { useMemo, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
const CATEGORY_COLORS = {
  Fiction: '#f59e0b',
  Dystopian: '#ef4444',
  Romance: '#ec4899',
  Classic: '#3b82f6',
  Adventure: '#10b981',
  Fantasy: '#8b5cf6',
};

const BOOK_W = 0.3;
const BOOK_D = 0.6;
const GAP = 0.15;
const PER_SHELF = 8;

function Book({ position, w, h, color, title, onClick }) {
  const ref = useRef();
  const [hover, setHover] = useState(false);

  useFrame(() => {
    if (ref.current) {
      ref.current.scale.y += ((hover ? 1.1 : 1) - ref.current.scale.y) * 0.1;
      ref.current.position.z += ((hover ? 0.08 : 0) - (ref.current.position.z - position[2])) * 0.1;
    }
  });

  return (
    <group position={position}>
      {/* Main body */}
      <mesh
        ref={ref}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        onClick={onClick}
        castShadow
      >
        <boxGeometry args={[w, h, BOOK_D]} />
        <meshStandardMaterial
          color={hover ? '#fafafa' : color}
          roughness={0.4}
          metalness={0.1}
          emissive={hover ? color : '#000000'}
          emissiveIntensity={hover ? 0.4 : 0}
        />
      </mesh>
      {/* Spine label */}
      <Text
        position={[position[0] + w / 2 + 0.015, position[1], position[2]]}
        fontSize={0.055}
        color="#fafafa"
        anchorX="center"
        anchorY="middle"
        rotation={[0, Math.PI / 2, 0]}
        maxWidth={BOOK_D * 0.7}
      >
        {title.length > 14 ? title.slice(0, 12) + '..' : title}
      </Text>
      {/* Pages edge */}
      <mesh position={[position[0] + w / 2 + 0.005, position[1], position[2]]}>
        <boxGeometry args={[0.006, h * 0.88, BOOK_D * 0.78]} />
        <meshStandardMaterial color="#f5f0eb" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Shelf({ y, w }) {
  return (
    <group>
      <mesh position={[0, y, 0]} receiveShadow>
        <boxGeometry args={[w, 0.05, BOOK_D + 0.3]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh position={[0, y + 0.025, BOOK_D / 2 + 0.15]}>
        <boxGeometry args={[w, 0.02, 0.03]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

export default function Bookshelf3D({ books = [] }) {
  const [selected, setSelected] = useState(null);

  const { layout, camPos } = useMemo(() => {
    if (!books.length) return { layout: [], camPos: [0, 0.5, 4] };

    const n = Math.min(Math.max(Math.ceil(books.length / PER_SHELF), 1), 4);
    const per = Math.ceil(books.length / n);
    const width = per * (BOOK_W + GAP) + 0.6;

    const items = [];
    for (let r = 0; r < n; r++) {
      const y = 0.65 * (n - r) - 0.15;
      items.push({ y, width, shelfIdx: r });
    }

    const dist = Math.max(width * 0.65, 2.8);
    return { layout: items, camPos: [0, 0.3, Math.min(dist, 7)] };
  }, [books]);

  const bookRows = useMemo(() => {
    if (!books.length) return [];
    const n = Math.min(Math.max(Math.ceil(books.length / PER_SHELF), 1), 4);
    const per = Math.ceil(books.length / n);
    const items = [];
    for (let r = 0; r < n; r++) {
      const y = 0.65 * (n - r) - 0.15;
      for (let c = 0; c < per; c++) {
        const idx = r * per + c;
        if (idx >= books.length) break;
        const b = books[idx];
        const x = (c - per / 2) * (BOOK_W + GAP) + (BOOK_W + GAP) / 2;
        items.push({
          ...b,
          x, y,
          w: BOOK_W,
          h: 0.45 + (b.title.length % 5) * 0.015,
          color: CATEGORY_COLORS[b.category] || '#888',
        });
      }
    }
    return items;
  }, [books]);

  if (!books.length) {
    return (
      <div className="flex items-center justify-center h-80 border-2" style={{ borderColor: 'var(--color-border)' }}>
        <p className="font-mono text-sm" style={{ color: 'var(--color-text-muted)' }}>TIDAK ADA DATA BUKU</p>
      </div>
    );
  }

  return (
    <div>
      {/* Info panel */}
      {selected && (
        <div className="mb-4 p-4 border-2" style={{ borderColor: 'var(--color-primary)' }}>
          <p className="font-mono text-sm" style={{ color: 'var(--color-text-primary)' }}>
            <span className="text-primary font-bold">&gt;</span> {selected.title}
            <span style={{ color: 'var(--color-text-muted)' }} className="ml-2">— {selected.author}</span>
            <span className="ml-3 font-mono text-xs border px-2 py-0.5" style={{ color: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}>
              {selected.category}
            </span>
            <span className="ml-2 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Stok: {selected.available_copies}/{selected.total_copies}
            </span>
          </p>
        </div>
      )}

      {/* 3D Canvas */}
      <div className="w-full relative" style={{ height: 'clamp(300px, 50vh, 500px)' }}>
        <Canvas shadows camera={{ position: camPos, fov: 35 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 5, 4]} intensity={1} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
          <directionalLight position={[-2, 1, -1]} intensity={0.3} />
          <pointLight position={[0, 3, 0]} intensity={0.2} color="#f59e0b" />

          <group position={[0, 0.25, 0]}>
            {layout.map((s) => (
              <Shelf key={s.shelfIdx} y={s.y - 0.025 - 0.35} w={s.width} />
            ))}
            {bookRows.map((b) => (
              <Book
                key={b.book_id}
                position={[b.x, b.y, 0]}
                w={b.w}
                h={b.h}
                color={b.color}
                title={b.title}
                onClick={() => setSelected(b)}
              />
            ))}
          </group>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
            <planeGeometry args={[12, 12]} />
            <shadowMaterial transparent opacity={0.12} />
          </mesh>

          <OrbitControls
            enablePan={false}
            minPolarAngle={0.8}
            maxPolarAngle={1.8}
            minDistance={1.8}
            maxDistance={camPos[2] * 2.2}
            rotateSpeed={0.6}
          />
        </Canvas>
      </div>

      <p className="font-mono text-xs mt-2 text-center" style={{ color: 'var(--color-text-muted)' }}>
        [ {books.length} BUKU | SERET UNTUK MEMUTAR | KLIK BUKU UNTUK DETAIL ]
      </p>
    </div>
  );
}
