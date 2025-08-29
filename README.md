# WebGPU-Enhanced 3D Carousel with React Three Fiber

<img width="1920" height="1080" alt="vibecoding-thumbnail" src="https://github.com/user-attachments/assets/a979620e-d8ba-4b2d-bf34-dc3606a9282d" />

An enhanced version of the original 3D carousel slider with WebGPU support, TypeScript, and performance optimizations.

[Video tutorial](https://youtu.be/wzhpCNzbgxE) - [Final demo](https://3d-carousel.wawasensei.dev)

## Attribution

This project is built upon the excellent work by [@wass08](https://github.com/wass08) from the original [r3f-carousel-slider](https://github.com/wass08/r3f-carousel-slider) repository. The core carousel functionality and visual design concepts are credited to the original author.

## What's Different in This Version

This fork enhances the original project with several production-ready improvements:

### 🚀 **Technical Enhancements**

- **Full TypeScript Migration** - Converted entire codebase from JavaScript to TypeScript for better type safety and developer experience
- **Smart Fallback System** - Automatic WebGPU detection with graceful fallback to a simple Unsupported Browser screen/message.
- **Advanced Error Handling** - Added `WebGPUErrorBoundary` and `UnsupportedBrowser` components for better error states
- **Performance Optimizations** - Optimized WebGPU renderer usage and component lazy loading for better performance
- **Code Splitting & Lazy Loading** - Optimized bundle size with dynamic imports and better chunking strategies

### 🛠️ **Development Experience**

- **Enhanced Build System** - Optimized Vite configuration with advanced terser settings and intelligent chunk splitting
- **Comprehensive Type System** - Added detailed TypeScript definitions for all components and utilities
- **Better DevTools** - Enhanced debugging experience with proper error boundaries and console warnings

### 🎨 **User Experience Improvements**

- **Improved Accessibility** - Better error messaging and fallback states for users with unsupported hardware

### 📦 **Architecture Improvements**

- **Modular Component Structure** - Better separation of concerns with dedicated error handling components
- **Type-Safe Props** - All component props are fully typed with comprehensive interfaces
- **Optimized Dependencies** - Updated to latest versions of Three.js, React Three Fiber, and related packages
- **Production-Ready Config** - Enhanced Vite configuration with optimized bundling for production deployments

## Core Features (from Original)

- Interactive 3D image carousel with smooth physics-based rotation
- Mouse wheel and drag controls for navigation
- Responsive design with customizable dimensions
- Beautiful visual effects with opacity and bend transformations
- Built with React Three Fiber and Three.js

## Getting Started

```bash
# Install dependencies
npm install
# or
yarn install

# Start development server
npm run dev
# or
yarn dev

# Build for production
npm run build
# or
yarn build
```

## Browser Compatibility

- **WebGPU**: Chrome 113+, Edge 113+ (with WebGPU flag enabled)
- **WebGL Fallback**: All modern browsers
- Automatic detection and graceful degradation for unsupported browsers

## License

MIT License - See [LICENSE](LICENSE) file for details

## Credits

- Original concept and implementation: [@wass08](https://github.com/wass08)
- WebGPU enhancements and TypeScript migration: Enhanced by [@lionkeng](https://github.com/lionkeng) with Claude Code assistance
