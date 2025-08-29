import { MutableRefObject } from 'react';
import * as THREE from 'three/webgpu';

// Carousel Configuration Types
export interface CarouselControls {
  radius: number;
  imageWidth: number;
  imageHeight: number;
  cornerRadius: number;
  bendAmount: number;
  backgroundColor: string;
  centerOpacity: number;
  adjacentOpacity: number;
  farOpacity: number;
  friction: number;
  wheelSensitivity: number;
  dragSensitivity: number;
  enableSnapping: boolean;
}

// Image Carousel Props
export interface ImageCarouselProps {
  images?: string[];
  radius?: number;
  imageWidth?: number;
  imageHeight?: number;
  cornerRadius?: number;
  bendAmount?: number;
  centerOpacity?: number;
  adjacentOpacity?: number;
  farOpacity?: number;
  friction?: number;
  wheelSensitivity?: number;
  dragSensitivity?: number;
  enableSnapping?: boolean;
}

// Image Plane Props
export interface ImagePlaneProps {
  texture: THREE.Texture;
  index: number;
  total: number;
}

// Animation Refs
export interface AnimationRefs {
  rotationRef: MutableRefObject<number>;
  velocityRef: MutableRefObject<number>;
  targetRotationRef: MutableRefObject<number>;
  isDragging: MutableRefObject<boolean>;
  lastMouseX: MutableRefObject<number>;
  isSnapping: MutableRefObject<boolean>;
}

// Custom Event Types
export interface WheelEventHandler {
  (event: WheelEvent): void;
}

export interface MouseEventHandler {
  (event: MouseEvent): void;
}

export interface TouchEventHandler {
  (event: TouchEvent): void;
}

// CSS Style Types
export interface StyleObject {
  [key: string]: string | number;
}

// Vite FrameLoop Types
export type FrameLoop = "never" | "always" | "demand";