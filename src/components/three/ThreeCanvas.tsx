import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

interface ThreeCanvasProps {
  children: React.ReactNode;
}

export default function ThreeCanvas({ children }: ThreeCanvasProps) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
      <Canvas
        shadows
        camera={{ position: [0, 14, 12], fov: 40, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false, toneMapping: 3 }}
        style={{ background: '#1a1a2e' }}
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.5} color="#ffffff" />
          <directionalLight
            position={[8, 15, 8]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-far={40}
            shadow-camera-left={-12}
            shadow-camera-right={12}
            shadow-camera-top={12}
            shadow-camera-bottom={-12}
          />
          <hemisphereLight args={['#87ceeb', '#3a5f3a', 0.3]} />

          {/* Controls - limited rotation */}
          <OrbitControls
            enableDamping
            dampingFactor={0.1}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={8}
            maxDistance={25}
            target={[0, 0, 0]}
          />

          {children}
        </Suspense>
      </Canvas>
    </div>
  );
}
