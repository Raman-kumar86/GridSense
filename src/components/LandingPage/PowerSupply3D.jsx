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
  const { scene } = useGLTF("/models/power_grid_facility-v1.glb");
  // Adjust scale if needed based on model size
  return (
    <primitive object={scene} scale={[0.5, 0.5, 0.5]} position={[0, -2, 0]} />
  );
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div
        style={{
          color: "#20e3b2",
          fontSize: "1.5rem",
          fontWeight: "bold",
          textAlign: "center",
          background: "rgba(0,0,0,0.6)",
          padding: "1rem",
          borderRadius: "8px",
          backdropFilter: "blur(4px)",
          border: "1px solid rgba(32,227,178,0.3)",
        }}
      >
        {progress.toFixed(0)}% loaded
      </div>
    </Html>
  );
}

export default function PowerSupply3D() {
  return (
    <div className="absolute inset-0 w-full h-full z-0">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [10, 5, 10], fov: 45 }}>
        <Suspense fallback={<Loader />}>
          <Stage
            environment="city"
            intensity={0.8}
            preset="rembrandt"
            adjustCamera={false} // Manual camera control
          >
            <Model />
          </Stage>
        </Suspense>
        <OrbitControls
          autoRotate
          autoRotateSpeed={0.5}
          enableZoom={false}
          maxPolarAngle={Math.PI / 2} // Prevent going under ground
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>
      {/* Overlay Gradient for Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent pointer-events-none"></div>
    </div>
  );
}
