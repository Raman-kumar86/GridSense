import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  useGLTF,
  Stage,
  OrbitControls,
  useProgress,
  Html,
} from "@react-three/drei";

function Model() {
  const { scene } = useGLTF("/models/electrical_panel_01.glb");
  // Adjust scale/position for the "Monitor" view
  // Panel is likely taller/smaller than a substation, so we scale up or zoom in
  return (
    <primitive object={scene} scale={[1.8, 1.8, 1.8]} position={[0, -2.5, 0]} />
  );
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div
        style={{
          color: "#00E676", // Green for "Protection/Safety" theme
          fontSize: "1.2rem",
          fontWeight: "bold",
          textAlign: "center",
          background: "rgba(0,0,0,0.8)",
          padding: "1rem",
          borderRadius: "8px",
          border: "1px solid #00E676",
        }}
      >
        LOADING TWIN...
        <br />
        {progress.toFixed(0)}%
      </div>
    </Html>
  );
}

export default function Substation3D() {
  return (
    <div className="w-full h-full relative bg-gray-900/50">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [4, 2, 6], fov: 35 }}>
        {/* Cinematic Atmosphere */}
        <color attach="background" args={["#020408"]} />
        <fog attach="fog" args={["#020408", 5, 20]} />

        <Suspense fallback={<Loader />}>
          {/* 'City' usually gives good reflections for metal panels */}
          <Stage
            environment="city" // 'City' usually gives good reflections for metal panels
            intensity={0.6}
            preset="rembrandt"
            adjustCamera={false}
          >
            <Model />
          </Stage>
          {/* Custom Spotlights for drama */}
          <spotLight
            position={[5, 10, 5]}
            angle={0.25}
            penumbra={1}
            intensity={2}
            color="#00F5FF"
            castShadow
          />
          <pointLight position={[-5, 2, -2]} intensity={0.8} color="#7B42F6" />
        </Suspense>
        <OrbitControls
          autoRotate
          autoRotateSpeed={0.8}
          enableZoom={true} // Allow user to explore
          maxPolarAngle={Math.PI / 2.1}
          minDistance={3}
          maxDistance={12}
        />
      </Canvas>

      {/* HUD Overlay for "Digital Twin" look */}
      <div className="absolute top-6 left-6 pointer-events-none select-none">
        <div className="text-xs text-green-400 font-mono mb-2 border-l-2 border-green-500 pl-2">
          ASSET_ID: <span className="text-white">PNL_MAIN_01</span>
        </div>
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-green-500/30">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#00E676]"></div>
          <span className="text-xs font-bold text-green-400 tracking-widest">
            LIVE FEED
          </span>
        </div>
      </div>

      {/* Bottom Data Overlay */}
      <div className="absolute bottom-6 right-6 pointer-events-none text-right">
        <div className="text-[10px] text-gray-500 font-mono">PANEL_LOAD</div>
        <div className="text-xl font-bold text-white font-mono">62.8 KW</div>
      </div>
    </div>
  );
}
