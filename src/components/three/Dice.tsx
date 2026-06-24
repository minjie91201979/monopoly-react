import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { DiceResult } from '../../game/types';
import * as THREE from 'three';

interface DiceProps {
  diceResult: DiceResult | null;
}

function DiceFace({ value, position }: { value: number; position: THREE.Vector3Tuple }) {
  // Simple dot patterns for die faces
  const dots = useMemo(() => {
    const positions: [number, number][] = [];
    switch (value) {
      case 1: positions.push([0, 0]); break;
      case 2: positions.push([-1, 1], [1, -1]); break;
      case 3: positions.push([-1, 1], [0, 0], [1, -1]); break;
      case 4: positions.push([-1, 1], [1, 1], [-1, -1], [1, -1]); break;
      case 5: positions.push([-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]); break;
      case 6: positions.push([-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]); break;
    }
    return positions;
  }, [value]);

  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color="#f5f5f0" roughness={0.4} />
      </mesh>
      {dots.map(([dx, dy], i) => (
        <mesh key={i} position={[dx * 0.22, dy * 0.22, 0.01]}>
          <circleGeometry args={[0.1, 8]} />
          <meshStandardMaterial color="#222222" roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

export default function Dice({ diceResult }: DiceProps) {
  const die1Ref = useRef<THREE.Group>(null);
  const die2Ref = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const time = useRef(0);

  useFrame((_, delta) => {
    if (!diceResult) {
      time.current += delta;
      // Idle floating animation
      if (die1Ref.current) {
        die1Ref.current.rotation.y += delta * 0.3;
        die1Ref.current.position.y = Math.sin(time.current * 1.5) * 0.05;
      }
      if (die2Ref.current) {
        die2Ref.current.rotation.x += delta * 0.25;
        die2Ref.current.position.y = Math.sin(time.current * 1.5 + 1) * 0.05;
      }
    } else {
      // Show result - face user
      if (die1Ref.current) {
        die1Ref.current.rotation.set(0, 0, 0);
        die1Ref.current.position.y = 0;
      }
      if (die2Ref.current) {
        die2Ref.current.rotation.set(0, 0, 0);
        die2Ref.current.position.y = 0;
      }
    }
  });

  const facePositions: THREE.Vector3Tuple[] = [
    [0, 0, 0.501],        // front
    [0, 0, -0.501],       // back
    [0, 0.501, 0],        // top
    [0, -0.501, 0],       // bottom
    [-0.501, 0, 0],       // left
    [0.501, 0, 0],        // right
  ];

  const die1Value = diceResult?.dice1 || 1;
  const die2Value = diceResult?.dice2 || 1;

  return (
    <group position={[0, 1.2, 0]}>
      {/* Die 1 */}
      <group ref={die1Ref} position={[-0.35, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <DiceFace value={diceResult ? die1Value : 1} position={facePositions[0]} />
        <DiceFace value={diceResult ? (die1Value <= 3 ? die1Value + 2 : die1Value - 1) : 2} position={facePositions[1]} />
        <DiceFace value={diceResult ? (die1Value <= 3 ? die1Value + 3 : die1Value - 3) : 3} position={facePositions[2]} />
        <DiceFace value={diceResult ? 7 - die1Value : 4} position={facePositions[3]} />
        <DiceFace value={diceResult ? (die1Value === 1 ? 5 : die1Value === 6 ? 2 : die1Value + 1) : 5} position={facePositions[4]} />
        <DiceFace value={diceResult ? (die1Value === 1 ? 6 : 7 - die1Value + 1) : 6} position={facePositions[5]} />
      </group>

      {/* Die 2 */}
      <group ref={die2Ref} position={[0.35, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <DiceFace value={diceResult ? die2Value : 1} position={facePositions[0]} />
        <DiceFace value={diceResult ? (die2Value <= 3 ? die2Value + 2 : die2Value - 1) : 2} position={facePositions[1]} />
        <DiceFace value={diceResult ? (die2Value <= 3 ? die2Value + 3 : die2Value - 3) : 3} position={facePositions[2]} />
        <DiceFace value={diceResult ? 7 - die2Value : 4} position={facePositions[3]} />
        <DiceFace value={diceResult ? (die2Value === 1 ? 5 : die2Value === 6 ? 2 : die2Value + 1) : 5} position={facePositions[4]} />
        <DiceFace value={diceResult ? (die2Value === 1 ? 6 : 7 - die2Value + 1) : 6} position={facePositions[5]} />
      </group>
    </group>
  );
}
