import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const COLORS = ['#f59e0b', '#ef4444', '#ec4899', '#3b82f6', '#10b981', '#8b5cf6', '#06b6d4', '#f97316'];

const SAMPLE_BOOKS = [
  'To Kill a Mockingbird', '1984', 'Pride and Prejudice',
  'The Great Gatsby', 'The Hobbit', 'Harry Potter',
  'The Catcher in the Rye', 'Brave New World',
];

function Book({ position, w, h, color, delay }) {
  const ref = useRef();
  const targetY = position[1];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.8 - delay;
    if (ref.current) {
      ref.current.position.y = targetY + Math.sin(t) * 0.03;
      const rotZ = Math.sin(t * 0.5 + delay) * 0.02;
      ref.current.rotation.z = rotZ;
    }
  });

  return (
    <group ref={ref} position={[position[0], targetY, position[2]]}>
      <mesh castShadow>
        <boxGeometry args={[w, h, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[w / 2 + 0.005, 0, 0]}>
        <boxGeometry args={[0.005, h * 0.85, 0.4]} />
        <meshStandardMaterial color="#f5f0eb" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Shelf({ y, w }) {
  return (
    <group>
      <mesh position={[0, y, 0]} receiveShadow>
        <boxGeometry args={[w, 0.05, 0.8]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh position={[0, y + 0.025, 0.4]}>
        <boxGeometry args={[w, 0.02, 0.03]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

export default function OnboardingBookshelf() {
  const groupRef = useRef();

  const { shelves, books } = useMemo(() => {
    const perShelf = 4;
    const nShelves = 2;
    const bookW = 0.35;
    const gap = 0.2;
    const shelfW = perShelf * (bookW + gap) + 0.4;

    const shelves = [];
    const books = [];

    for (let r = 0; r < nShelves; r++) {
      const shelfY = 0.85 * (nShelves - r) - 0.2;
      const shelfTop = shelfY - 0.05 + 0.025;
      shelves.push({ y: shelfY - 0.05, w: shelfW });

      for (let c = 0; c < perShelf; c++) {
        const idx = r * perShelf + c;
        if (idx >= SAMPLE_BOOKS.length) break;
        const x = (c - perShelf / 2) * (bookW + gap) + (bookW + gap) / 2;
        const h = 0.55 + (SAMPLE_BOOKS[idx].length % 5) * 0.02;
        const bookY = shelfTop + h / 2 + 0.005;
        books.push({
          position: [x, bookY, 0],
          w: bookW,
          h,
          color: COLORS[idx % COLORS.length],
          delay: idx * 0.15,
        });
      }
    }

    return { shelves, books };
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1} castShadow />
      <directionalLight position={[-2, 1, -1]} intensity={0.3} />
      <pointLight position={[0, 3, 0]} intensity={0.2} color="#f59e0b" />

      {shelves.map((s, i) => (
        <Shelf key={i} y={s.y} w={s.w} />
      ))}
      {books.map((b, i) => (
        <Book key={i} {...b} />
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <shadowMaterial transparent opacity={0.1} />
      </mesh>
    </group>
  );
}
