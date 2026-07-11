import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function RotatingTorus({ position, color, size, speed, offset }) {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = clock.getElapsedTime() * speed + offset;
      meshRef.current.rotation.y = clock.getElapsedTime() * speed * 0.7 + offset;
      meshRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.5 + offset) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <torusGeometry args={[size, size * 0.3, 16, 32]} />
      <meshStandardMaterial
        color={color}
        wireframe
        transparent
        opacity={0.15}
      />
    </mesh>
  );
}

function RotatingIcosahedron({ position, color, size, speed, offset }) {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = clock.getElapsedTime() * speed * 0.5;
      meshRef.current.rotation.y = clock.getElapsedTime() * speed;
      meshRef.current.position.x = position[0] + Math.sin(clock.getElapsedTime() * 0.3 + offset) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[size, 0]} />
      <meshStandardMaterial
        color={color}
        wireframe
        transparent
        opacity={0.1}
      />
    </mesh>
  );
}

export default function GeometricBackground() {
  const shapes = useMemo(() => [
    { Component: RotatingTorus, position: [-3, 1, -2], color: '#f59e0b', size: 0.8, speed: 0.2, offset: 0 },
    { Component: RotatingIcosahedron, position: [3, -0.5, -3], color: '#ef4444', size: 0.6, speed: 0.3, offset: 1.5 },
    { Component: RotatingTorus, position: [-2, -1.5, -4], color: '#3b82f6', size: 0.5, speed: 0.25, offset: 3 },
    { Component: RotatingIcosahedron, position: [4, 1.5, -5], color: '#10b981', size: 0.4, speed: 0.35, offset: 0.7 },
    { Component: RotatingTorus, position: [0, 2.5, -6], color: '#f59e0b', size: 1, speed: 0.15, offset: 2.1 },
  ], []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 opacity-40">
      <Canvas camera={{ position: [0, 0, 6], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 3, 2]} intensity={0.8} />
        {shapes.map(({ Component, position, color, size, speed, offset }, i) => (
          <Component
            key={i}
            position={position}
            color={color}
            size={size}
            speed={speed}
            offset={offset}
          />
        ))}
      </Canvas>
    </div>
  );
}
