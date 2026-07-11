import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const BOOKS = [
  { title: 'Pro React', h: 0.55, color: '#f59e0b' },
  { title: 'Node.js', h: 0.5, color: '#10b981' },
  { title: 'Express', h: 0.52, color: '#3b82f6' },
  { title: 'Postgres', h: 0.48, color: '#8b5cf6' },
];

function Book({ position, w, h, color, delay }) {
  const ref = useRef();
  const targetY = position[1];

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = targetY + Math.sin(clock.getElapsedTime() * 0.6 + delay) * 0.02;
    }
  });

  return (
    <mesh ref={ref} position={[position[0], targetY, position[2]]} castShadow>
      <boxGeometry args={[w, h, 0.35]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

export default function LoginBookshelf() {
  const groupRef = useRef();

  const bookW = 0.3;
  const gap = 0.2;
  const count = BOOKS.length;
  const shelfW = count * (bookW + gap) + 0.3;

  const books = useMemo(() =>
    BOOKS.map((b, i) => {
      const x = (i - (count - 1) / 2) * (bookW + gap);
      return { ...b, position: [x, 0.03 + b.h / 2, 0], w: bookW, delay: i * 0.2 };
    }),
  []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.2) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1} castShadow />

      <mesh position={[0, -0.025, 0]} receiveShadow>
        <boxGeometry args={[shelfW, 0.05, 0.55]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, shelfW > 2 ? 0.275 : 0.275]}>
        <boxGeometry args={[shelfW, 0.02, 0.03]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.3} />
      </mesh>

      {books.map((b, i) => (
        <Book key={i} {...b} />
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[6, 6]} />
        <shadowMaterial transparent opacity={0.08} />
      </mesh>
    </group>
  );
}
