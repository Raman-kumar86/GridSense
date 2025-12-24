import React, { useState, Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Stage,
  Float,
  Html,
  useProgress,
  Text,
  PerspectiveCamera,
} from "@react-three/drei";
import { animated, useSpring, config } from "@react-spring/three";
import * as THREE from "three";
import PremiumGuard from "../components/PremiumGuard";

// --- Advanced Transformer Model ---

function TransformerModel({ isXray, isExploded }) {
  // Animation Springs
  const { shellY, coilExpand, corePulse } = useSpring({
    shellY: isExploded ? 4.5 : 0,
    coilExpand: isExploded ? 2.2 : 0,
    corePulse: isExploded ? 1.5 : 0.5,
    config: { mass: 2, tension: 100, friction: 30 },
  });

  // Simulated Meter Data
  const [voltage, setVoltage] = useState(13200);
  const [current, setCurrent] = useState(420);
  const [temp, setTemp] = useState(65);

  useFrame((state) => {
    // Fluctuate values subtly
    if (state.clock.elapsedTime % 0.1 < 0.02) {
      setVoltage((v) => v + (Math.random() - 0.5) * 50);
      setCurrent((c) => c + (Math.random() - 0.5) * 2);
      setTemp((t) => t + (Math.random() - 0.5) * 0.1);
    }
  });

  return (
    <group position={[0, -2, 0]}>
      {/* 1. BASE PLATFORM */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[7, 0.4, 5]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>

      {/* 2. THE CORE ASSEMBLY (Inner coils + Iron core) */}
      <group position={[0, 2, 0]}>
        {/* Main Iron Core */}
        <mesh>
          <cylinderGeometry args={[1.2, 1.2, 3.8, 32]} />
          <meshStandardMaterial color="#333" roughness={0.7} metalness={0.8} />
        </mesh>

        {/* Glowing Energy Rings (The "Heart") */}
        <animated.mesh
          scale={corePulse.to((p) => [1 + p * 0.05, 1, 1 + p * 0.05])}
        >
          <cylinderGeometry args={[1.25, 1.25, 3.0, 32, 1, true]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </animated.mesh>

        {/* 3. PRIMARY WINDINGS (Coils) - Animated Explode */}
        {[-1.8, 0, 1.8].map((offset, i) => (
          <animated.mesh
            key={i}
            position-x={isExploded ? offset * 1.5 : offset}
            position-z={isExploded ? (offset === 0 ? 0 : 0.5) : 0}
          >
            <cylinderGeometry args={[0.8, 0.8, 3.2, 24]} />
            <meshStandardMaterial
              color="#b87333" // Copper
              roughness={0.25}
              metalness={0.6}
              wireframe={isXray}
            />
          </animated.mesh>
        ))}
      </group>

      {/* 4. THE SHELL / CASING (Moves Up) */}
      <animated.mesh position-y={shellY.to((y) => 2 + y)}>
        {/* Main Tank Body */}
        <boxGeometry args={[5, 4, 3]} />

        {isXray ? (
          <meshPhysicalMaterial
            color="#00ffff"
            transmission={0.7}
            roughness={0}
            thickness={1}
            transparent
            opacity={0.3}
            wireframe={false}
          />
        ) : (
          <meshStandardMaterial
            color="#475569"
            roughness={0.4}
            metalness={0.5}
          />
        )}

        {/* Attached Interface: Live 3D Meter */}
        <Html
          transform
          position={[1.5, 0.5, 1.51]}
          scale={0.4}
          rotation={[0, 0, 0]}
        >
          <div className="bg-black/90 border border-t-2 border-t-yellow-400 p-3 rounded-sm min-w-[160px] font-mono select-none shadow-[0_0_15px_rgba(250,204,21,0.3)]">
            <div className="mb-2">
              <div className="text-[10px] text-gray-400 mb-0.5">HV OUTPUT</div>
              <div className="text-2xl text-yellow-500 font-bold tracking-tighter leading-none">
                {Math.round(voltage)} <span className="text-sm">V</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-700">
              <div>
                <div className="text-[8px] text-gray-500 mb-0.5">LOAD</div>
                <div className="text-sm text-cyan-400 font-bold leading-none">
                  {Math.round(current)} A
                </div>
              </div>
              <div>
                <div className="text-[8px] text-gray-500 mb-0.5">OIL TEMP</div>
                <div className="text-sm text-orange-400 font-bold leading-none">
                  {temp.toFixed(1)}°C
                </div>
              </div>
            </div>

            <div className="flex gap-1 mt-2 justify-between items-center bg-black/50 p-1 rounded">
              <div className="flex gap-1.5 items-center">
                <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse"></div>
                <div className="text-[8px] text-red-400 font-bold tracking-wider">
                  LIVE
                </div>
              </div>
              <div className="text-[8px] text-gray-600">ID: TR-09</div>
            </div>
          </div>
        </Html>
      </animated.mesh>

      {/* 5. COOLING FINS (Attached to Shell logic but simpler geometry) */}
      <animated.group position-y={shellY.to((y) => 2 + y)}>
        {/* Left Side Fins */}
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={`l-${i}`} position={[-2.6, 0, (i - 2) * 0.5]}>
            <boxGeometry args={[0.2, 3, 0.1]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        ))}
        {/* Right Side Fins */}
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={`r-${i}`} position={[2.6, 0, (i - 2) * 0.5]}>
            <boxGeometry args={[0.2, 3, 0.1]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        ))}
      </animated.group>

      {/* 6. HIGH VOLTAGE BUSHINGS (Insulators on top) - Attached to Shell */}
      <animated.group position-y={shellY.to((y) => 4 + y)}>
        {[-1.5, 0, 1.5].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            {/* Insulator Stack */}
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.2, 0.3, 1.2, 16]} />
              <meshStandardMaterial color="#884444" roughness={0.3} />{" "}
              {/* Ceramic Brown */}
            </mesh>
            {/* Terminal Spike */}
            <mesh position={[0, 1.2, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.5, 8]} />
              <meshStandardMaterial
                color="#silver"
                metalness={1}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}
      </animated.group>
    </group>
  );
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="text-cyan-400 font-mono text-xl tracking-widest border border-cyan-500 p-4 bg-black/80 rounded shadow-[0_0_20px_#06b6d4]">
        BUILDING MODEL... {progress.toFixed(0)}%
      </div>
    </Html>
  );
}

// --- Main Page Component ---

export default function XRayTwin() {
  const [isXray, setIsXray] = useState(false);
  const [isExploded, setIsExploded] = useState(false);

  return (
    <PremiumGuard>
      <div className="w-full h-screen bg-black relative overflow-hidden font-mono">
        {/* HUD: Top Bar */}
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none z-10">
          <div>
            <div className="text-xs text-cyan-600 mb-1">
              SYSTEM_ID: X-RAY-009
            </div>
            <h1 className="text-3xl text-white font-bold tracking-tighter shadow-cyan-glow">
              DIGITAL TWIN <span className="text-cyan-400">v2.0</span>
            </h1>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-0.5 bg-cyan-900/30 text-cyan-400 text-[10px] border border-cyan-500/30">
                ONLINE
              </span>
              <span className="px-2 py-0.5 bg-cyan-900/30 text-cyan-400 text-[10px] border border-cyan-500/30">
                LATENCY: 4ms
              </span>
              {isExploded && (
                <span className="px-2 py-0.5 bg-pink-900/30 text-pink-400 text-[10px] border border-pink-500/30 animate-pulse">
                  MAINTENANCE MODE
                </span>
              )}
            </div>
          </div>

          {/* Controls - Pointer Events Auto */}
          <div className="flex flex-col gap-3 pointer-events-auto">
            <button
              onClick={() => setIsXray(!isXray)}
              className={`px-6 py-2 border transition-all duration-300 font-bold tracking-wider hover:shadow-[0_0_15px_#06b6d4] ${
                isXray
                  ? "bg-cyan-500 text-black border-cyan-400 shadow-[0_0_20px_#06b6d4]"
                  : "bg-black/50 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10"
              }`}
            >
              {isXray ? "DISABLE X-RAY" : "ENABLE X-RAY"}
            </button>
            <button
              onClick={() => setIsExploded(!isExploded)}
              className={`px-6 py-2 border transition-all duration-300 font-bold tracking-wider hover:shadow-[0_0_15px_#f472b6] ${
                isExploded
                  ? "bg-pink-500 text-black border-pink-400 shadow-[0_0_20px_#f472b6]"
                  : "bg-black/50 text-pink-400 border-pink-500/30 hover:bg-pink-500/10"
              }`}
            >
              {isExploded ? "IMPLODE VIEW" : "EXPLODE VIEW"}
            </button>
          </div>
        </div>

        {/* 3D Canvas */}
        <Canvas shadows dpr={[1, 2]} camera={{ position: [8, 5, 10], fov: 45 }}>
          <color attach="background" args={["#050510"]} />
          <fog attach="fog" args={["#050510", 5, 30]} />

          <Suspense fallback={<Loader />}>
            <Stage environment="city" intensity={0.5} adjustCamera={false}>
              <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
                <TransformerModel isXray={isXray} isExploded={isExploded} />
              </Float>
            </Stage>

            {/* Dramatic Lighting */}
            <spotLight
              position={[10, 10, 10]}
              angle={0.15}
              penumbra={1}
              intensity={2}
              color="#00ffff"
              castShadow
            />
            <pointLight
              position={[-10, -10, -10]}
              intensity={1}
              color="#ff00ff"
            />

            {/* Inner Glow when X-Ray is on */}
            {isXray && (
              <pointLight
                position={[0, 1, 0]}
                intensity={2}
                color="#00ffff"
                distance={5}
              />
            )}
          </Suspense>

          <OrbitControls
            makeDefault
            autoRotate={!isExploded} // Stop rotation when working on explode
            autoRotateSpeed={0.5}
            minDistance={4}
            maxDistance={25}
          />

          {/* Background Grid Effect */}
          <gridHelper
            args={[50, 50, "#1e1e1e", "#0a0a0a"]}
            position={[0, -3, 0]}
          />
        </Canvas>

        {/* HUD: Bottom Info */}
        <div className="absolute bottom-8 left-8 p-4 border-l-2 border-cyan-500 bg-black/40 backdrop-blur pointer-events-none">
          <div className="text-xs text-gray-400 mb-1">COMPONENT STATUS</div>
          <div className="text-lg text-cyan-300 font-mono">
            TEMP: {isExploded ? "42°C (CORE EXPOSED)" : "38°C (STABLE)"}
          </div>
          <div className="text-lg text-cyan-300 font-mono">
            EFFICIENCY: 98.2%
          </div>
          <div className="mt-2 w-32 h-1 bg-gray-800">
            <div className={`h-full bg-cyan-500 animate-pulse w-[98%]`}></div>
          </div>
        </div>
      </div>
    </PremiumGuard>
  );
}
