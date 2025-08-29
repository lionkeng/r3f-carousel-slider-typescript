// React Three Fiber WebGPU type extensions
import { extend } from '@react-three/fiber';
import { NodeMaterial } from 'three/webgpu';
import type * as ReactThreeFiber from '@react-three/fiber';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      nodeMaterial: ReactThreeFiber.Object3DNode<NodeMaterial, typeof NodeMaterial>;
    }
  }
}

declare module '@react-three/fiber' {
  interface ThreeElements {
    nodeMaterial: ReactThreeFiber.Object3DNode<NodeMaterial, typeof NodeMaterial>;
  }
}

// Make sure NodeMaterial is available in the R3F catalog
extend({ NodeMaterial });