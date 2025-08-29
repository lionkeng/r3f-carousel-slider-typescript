import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate vendor chunks for better caching
          'react-vendor': ['react', 'react-dom'],
          // Only use WebGPU version to prevent multiple instances
          'three-webgpu': ['three/webgpu', 'three/tsl'],
          'r3f-vendor': ['@react-three/fiber', '@react-three/drei'],
          'dev-tools': ['leva']
        },
        // Optimize chunk loading
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId ? chunkInfo.facadeModuleId.split('/').pop() : 'chunk';
          return `assets/[name]-[hash].js`;
        },
        // Better compression for assets
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    // Enable better tree-shaking
    target: 'esnext',
    // Optimize bundle size
    minify: 'terser',
    terserOptions: {
      compress: {
        // Remove console logs in production
        drop_console: true,
        drop_debugger: true,
        // More aggressive optimization
        passes: 2,
        unsafe_comps: true,
        unsafe_math: true,
      },
      mangle: {
        // Safe mangling - avoid Three.js internal properties
        reserved: ['THREE', 'WebGPU', 'Canvas', 'Renderer']
      }
    },
    // Increase chunk size warning limit since we're using code-splitting
    chunkSizeWarningLimit: 600,
    // Enable source maps for better debugging
    sourcemap: false, // Disable in production for smaller builds
  },
  // Optimize dependencies for WebGPU-only build
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      '@react-three/fiber',
      'three/webgpu', // WebGPU-only Three.js
      'three/tsl', // Three Shading Language
      'attr-accept', // Fix ES module compatibility issue
    ],
    exclude: [
      // Don't pre-bundle large dependencies that we'll code-split
      // 'leva' - Re-enabled to fix attr-accept ES module issue
    ],
    // Fix ES module compatibility issues
    esbuildOptions: {
      target: 'es2020',
      define: {
        // Define WebGPU as the primary renderer
        'process.env.THREE_RENDERER': '"webgpu"',
        // Prevent Three.js from loading WebGL fallbacks
        'process.env.THREE_WEBGL_DISABLED': 'true'
      }
    }
  },
  // Enable better module resolution
  resolve: {
    alias: {
      // Allow absolute imports from src
      '@': '/src',
      // Redirect any 'three' imports to 'three/webgpu'
      'three$': 'three/webgpu',
    },
    // Ensure single instances of critical dependencies
    dedupe: ['react', 'react-dom', 'three/webgpu', 'three/tsl']
  },
  // Production-specific optimizations
  define: {
    // Remove development features in production
    __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'),
  },
  // Enable gzip compression for better transfer sizes
  server: {
    // Development server optimizations
    fs: {
      // Optimize file system access
      strict: false
    }
  }
})