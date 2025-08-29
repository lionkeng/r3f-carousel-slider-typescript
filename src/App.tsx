import { Canvas } from "@react-three/fiber";
import { Suspense, lazy, useState, useEffect, useCallback } from "react";
import { WebGPURenderer } from "three/webgpu";
import { OverlayComponent } from "./components/OverlayComponent";
import { UnsupportedBrowser } from "./components/UnsupportedBrowser";
import { WebGPUErrorBoundary } from "./components/WebGPUErrorBoundary";
import type { FrameLoop } from "./types";


// Lazy load the Experience component
const Experience = lazy(() => import("./components/Experience").then(module => ({ default: module.Experience })));

// Simplified WebGPU validation for production compatibility
const validateWebGPUSupport = async (): Promise<boolean> => {
  if (!navigator.gpu) {
    console.warn("WebGPU not available - enable in chrome://flags/#enable-unsafe-webgpu");
    return false;
  }
  
  try {
    const adapter = await navigator.gpu.requestAdapter({
      powerPreference: "high-performance",
      forceFallbackAdapter: false
    });
    
    if (!adapter) return false;
    
    const device = await adapter.requestDevice();
    if (!device) return false;
    
    // Basic WebGPU context test instead of full Three.js renderer test
    // This avoids production bundle issues with WebGPURenderer instantiation
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgpu');
    
    canvas.remove();
    
    // If we got here with a valid adapter, device, and context, WebGPU is working
    return !!(context && adapter && device);
  } catch (error) {
    console.warn("WebGPU validation failed:", error);
    return false;
  }
};

const App: React.FC = () => {
  const [webGPUSupported, setWebGPUSupported] = useState<boolean | null>(null);
  const [frameloop] = useState<FrameLoop>("always");

  // Validate WebGPU support on mount
  useEffect(() => {
    validateWebGPUSupport().then(setWebGPUSupported).catch(() => {
      setWebGPUSupported(false);
    });
  }, []);

  // WebGPU renderer factory function for R3F
  const createWebGPURenderer = useCallback((canvas: HTMLCanvasElement | OffscreenCanvas) => {
    console.log("🔧 Creating WebGPU renderer for Canvas...");
    
    const renderer = new WebGPURenderer({
      canvas,
      powerPreference: "high-performance",
      antialias: true,
      alpha: false,
      stencil: false,
      forceWebGL: false
    });

    // Initialize WebGPU asynchronously but return renderer immediately
    renderer.init().then(() => {
      console.log("✅ WebGPU renderer initialized successfully");
    }).catch((error: Error) => {
      console.warn("⚠️ WebGPU renderer initialization encountered issue:", error.message);
      // Don't throw error - let Three.js handle fallbacks gracefully
    });
    
    console.log("🚀 WebGPU renderer created, will initialize async");
    return renderer;
  }, []);

  // Show loading while checking WebGPU support
  if (webGPUSupported === null) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#333',
        color: '#fff',
        fontFamily: 'Inter, sans-serif',
        fontSize: '1.2rem',
        gap: '10px'
      }}>
        <div>Checking WebGPU compatibility...</div>
        <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>
          Validating hardware acceleration support
        </div>
      </div>
    );
  }

  // Show unsupported browser message
  if (!webGPUSupported) {
    return (
      <>
        <UnsupportedBrowser />
        <OverlayComponent />
      </>
    );
  }

  // Render WebGPU-powered 3D experience
  return (
    <WebGPUErrorBoundary>
      <Canvas
        shadows
        camera={{ position: [0, 0, 12], fov: 45 }}
        frameloop={frameloop}
        gl={createWebGPURenderer as any} // Custom WebGPU renderer factory - TypeScript needs assertion for renderer functions
        onCreated={(state) => {
          console.log("✅ Canvas created with renderer:", state.gl.constructor.name);
        }}
      >
        <color attach="background" args={["#333"]} />
        <Suspense fallback={
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="gray" />
          </mesh>
        }>
          <Experience />
        </Suspense>
      </Canvas>
      <OverlayComponent />
    </WebGPUErrorBoundary>
  );
};

export default App;