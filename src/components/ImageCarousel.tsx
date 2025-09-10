import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, useCallback, memo } from "react";
import { 
  Texture, 
  Group, 
  Mesh, 
  DoubleSide, 
  SRGBColorSpace,
  TextureLoader
} from "three/webgpu";
import {
  abs,
  add,
  div,
  length,
  max,
  mix,
  mul,
  positionLocal,
  smoothstep,
  sub,
  texture,
  uv,
  vec4,
} from "three/tsl";
import { NodeMaterial } from "three/webgpu";
import { TextSprite } from "./TextSprite";
import type { 
  ImageCarouselProps, 
  ImagePlaneProps, 
  ImageData,
  WheelEventHandler,
  MouseEventHandler,
  TouchEventHandler
} from "../types";

// Memoized ImagePlane component optimized for WebGPU
const ImagePlane = memo<ImagePlaneProps & {
  radius: number;
  currentIndex: number;
  imageCount: number;
  imageWidth: number;
  imageHeight: number;
  cornerRadius: number;
  bendAmount: number;
  centerOpacity: number;
  adjacentOpacity: number;
  farOpacity: number;
  title?: string;
}>(({ 
  texture: imageTexture, 
  index, 
  total,
  radius,
  currentIndex,
  imageCount,
  imageWidth,
  imageHeight,
  cornerRadius,
  bendAmount,
  centerOpacity,
  adjacentOpacity,
  farOpacity,
  title
}) => {
  const meshRef = useRef<Mesh>(null);
  const angle = (index * Math.PI * 2) / total;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  const getImagePosition = (): number => {
    const totalImages = imageCount;
    let distance = Math.abs(index - currentIndex);

    if (distance > totalImages / 2) {
      distance = totalImages - distance;
    }

    return distance;
  };

  const getOpacity = (): number => {
    const position = getImagePosition();
    if (position === 0) return centerOpacity;
    if (position === 1) return adjacentOpacity;
    return farOpacity;
  };

  const getTextOpacity = (): number => {
    const position = getImagePosition();
    if (position === 0) return 1.0;  // Center image: 100% opacity
    if (position === 1) return 0.75; // Adjacent images: 75% opacity
    return 0;  // All other images: 0% opacity
  };

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.lookAt(0, meshRef.current.position.y, 0);
    }
  });

  // WebGPU-only NodeMaterial with TSL shaders and individual materials
  const roundedCornersMaterial = useMemo(() => {
    const material = new NodeMaterial();

    // Vertex shader: Individual plane cylindrical bending
    const position = positionLocal;
    const bendStrength = mul(bendAmount, 2.0);
    const normalizedX = div(position.x, imageWidth * 0.5);
    const curvature = mul(mul(normalizedX, normalizedX), bendStrength);
    const bentZ = add(position.z, curvature);

    material.positionNode = vec4(position.x, position.y, bentZ, position.w);

    // Fragment shader: Rounded corners with image texture
    const uvCoords = uv();
    const imageColor = texture(imageTexture, uvCoords);

    // Create rounded rectangle mask
    const center = sub(uvCoords, 0.5);
    const d = length(max(sub(abs(center), 0.5 - cornerRadius), 0.0));
    const mask = smoothstep(cornerRadius + 0.01, cornerRadius - 0.01, d);
    
    // Apply mask to create rounded corners with opacity
    const opacity = getOpacity();
    const finalColor = mix(vec4(0, 0, 0, 0), mul(imageColor, opacity), mask);

    material.colorNode = finalColor;
    material.transparent = true;
    material.side = DoubleSide;

    return material;
  }, [imageTexture, cornerRadius, bendAmount, imageWidth, currentIndex]);

  const opacity = getOpacity();
  const textOpacity = getTextOpacity();

  return (
    <group position={[x, 0, z]}>
      <mesh
        ref={meshRef}
        material={roundedCornersMaterial}
      >
        <planeGeometry args={[imageWidth, imageHeight, 32, 32]} />
      </mesh>
      {title && (
        <TextSprite
          text={title}
          position={[0, -imageHeight / 2 - 0.35, -0.01]}
          opacity={textOpacity}
          width={imageWidth * 0.9}
          bendAmount={bendAmount * -1} // Invert the bend direction
        />
      )}
    </group>
  );
});

ImagePlane.displayName = 'ImagePlane';

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images = [],
  radius = 5,
  imageWidth = 3,
  imageHeight = 4,
  cornerRadius = 0.15,
  bendAmount = 0.3,
  centerOpacity = 1.0,
  adjacentOpacity = 0.7,
  farOpacity = 0.3,
  friction = 0.95,
  wheelSensitivity = 0.002,
  dragSensitivity = 0.005,
  enableSnapping = true,
}) => {
  // Normalize images to ImageData format
  const normalizedImages: ImageData[] = useMemo(() => {
    return images.map((img) => {
      if (typeof img === 'string') {
        return { url: img, title: '' };
      }
      return img;
    });
  }, [images]);
  const groupRef = useRef<Group>(null);
  const { gl } = useThree();
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Animation state refs
  const rotationRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const isDragging = useRef<boolean>(false);
  const lastMouseX = useRef<number>(0);
  const targetRotationRef = useRef<number>(0);
  const isSnapping = useRef<boolean>(false);

  // Pre-calculated animation constants
  const animationConstants = useMemo(() => ({
    anglePerImage: (Math.PI * 2) / normalizedImages.length,
    velocityThreshold: 0.002,
    snapSpeed: 0.15,
    twoPi: Math.PI * 2
  }), [normalizedImages.length]);

  // Load textures with proper SRGB color space
  const imageUrls = normalizedImages.map(img => img.url);
  const textures = useLoader(TextureLoader, imageUrls, (loader) => {
    loader.crossOrigin = "anonymous";
  });

  textures.forEach((texture: Texture) => {
    texture.colorSpace = SRGBColorSpace;
  });


  // Event handlers with proper typing
  const handleWheel = useCallback<WheelEventHandler>((event) => {
    event.preventDefault();
    const wheelForce = event.deltaY * wheelSensitivity * 0.00001;
    velocityRef.current += wheelForce;
    isSnapping.current = false;
  }, [wheelSensitivity]);

  const handleMouseDown = useCallback<MouseEventHandler>((event) => {
    isDragging.current = true;
    lastMouseX.current = event.clientX;
    gl.domElement.style.cursor = "grabbing";
  }, [gl.domElement]);

  const handleMouseMove = useCallback<MouseEventHandler>((event) => {
    if (!isDragging.current) return;

    const deltaX = event.clientX - lastMouseX.current;
    const dragForce = deltaX * dragSensitivity * 0.00001;
    velocityRef.current += dragForce;
    lastMouseX.current = event.clientX;
    isSnapping.current = false;
  }, [dragSensitivity]);

  const handleMouseUp = useCallback<MouseEventHandler>(() => {
    isDragging.current = false;
    gl.domElement.style.cursor = "grab";
  }, [gl.domElement]);

  const handleTouchStart = useCallback<TouchEventHandler>((event) => {
    isDragging.current = true;
    lastMouseX.current = event.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback<TouchEventHandler>((event) => {
    if (!isDragging.current) return;

    const deltaX = event.touches[0].clientX - lastMouseX.current;
    const dragForce = deltaX * dragSensitivity * 0.00001;
    velocityRef.current += dragForce;
    lastMouseX.current = event.touches[0].clientX;
  }, [dragSensitivity]);

  const handleTouchEnd = useCallback<TouchEventHandler>(() => {
    isDragging.current = false;
  }, []);

  // Event listeners setup
  useEffect(() => {
    const canvas = gl.domElement;

    canvas.style.cursor = "grab";
    canvas.addEventListener("wheel", handleWheel, { passive: false });
    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mouseleave", handleMouseUp);

    canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: true });
    canvas.addEventListener("touchend", handleTouchEnd);

    return () => {
      canvas.removeEventListener("wheel", handleWheel);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mouseleave", handleMouseUp);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [gl.domElement, handleWheel, handleMouseDown, handleMouseMove, handleMouseUp, handleTouchStart, handleTouchMove, handleTouchEnd]);

  // Optimized animation loop with pre-calculated constants
  useFrame((_, delta: number) => {
    if (groupRef.current) {
      const { anglePerImage, velocityThreshold, snapSpeed, twoPi } = animationConstants;

      // Apply friction
      const frictionFactor = Math.pow(friction, delta * 60);
      velocityRef.current *= frictionFactor;

      // Snapping logic
      if (
        enableSnapping &&
        !isDragging.current &&
        !isSnapping.current &&
        Math.abs(velocityRef.current) < velocityThreshold
      ) {
        const currentRotation = rotationRef.current;
        const currentAngle = -currentRotation;
        const normalizedAngle = ((currentAngle % twoPi) + twoPi) % twoPi;

        const imageFloat = normalizedAngle / anglePerImage;
        const nearestImageIndex = Math.round(imageFloat) % normalizedImages.length;
        const targetRotation = -(nearestImageIndex * anglePerImage);

        let bestTargetRotation = targetRotation;
        const diff1 = Math.abs(targetRotation - currentRotation);
        const diff2 = Math.abs(targetRotation + twoPi - currentRotation);
        const diff3 = Math.abs(targetRotation - twoPi - currentRotation);

        if (diff2 < diff1 && diff2 < diff3) {
          bestTargetRotation = targetRotation + twoPi;
        } else if (diff3 < diff1 && diff3 < diff2) {
          bestTargetRotation = targetRotation - twoPi;
        }

        targetRotationRef.current = bestTargetRotation;
        isSnapping.current = true;
        velocityRef.current = 0;
      }

      // Smooth snapping animation
      if (isSnapping.current) {
        let diff = targetRotationRef.current - rotationRef.current;

        if (Math.abs(diff) > Math.PI) {
          if (diff > 0) {
            diff -= twoPi;
          } else {
            diff += twoPi;
          }
        }

        if (Math.abs(diff) < 0.005) {
          rotationRef.current = targetRotationRef.current;
          isSnapping.current = false;
        } else {
          rotationRef.current += diff * snapSpeed;
        }
      } else {
        rotationRef.current += velocityRef.current * delta * 60;
      }

      // Apply rotation
      groupRef.current.rotation.y = rotationRef.current;

      // Update current index with pre-calculated values
      const currentAngle = -rotationRef.current;
      const normalizedAngle = ((currentAngle % twoPi) + twoPi) % twoPi;
      const newIndex = Math.round(normalizedAngle / anglePerImage) % normalizedImages.length;

      if (newIndex !== currentIndex) {
        setCurrentIndex(newIndex);
      }
    }
  });

  if (!normalizedImages.length) return null;

  return (
    <group ref={groupRef}>
      {normalizedImages.map((imageData, index) => (
        <ImagePlane
          key={`${imageData.url}-${index}`}
          texture={textures[index]}
          index={index}
          total={normalizedImages.length}
          radius={radius}
          currentIndex={currentIndex}
          imageCount={normalizedImages.length}
          imageWidth={imageWidth}
          imageHeight={imageHeight}
          cornerRadius={cornerRadius}
          bendAmount={bendAmount}
          centerOpacity={centerOpacity}
          adjacentOpacity={adjacentOpacity}
          farOpacity={farOpacity}
          title={imageData.title}
        />
      ))}

      <pointLight position={[0, 2, 0]} intensity={0.5} />
      <ambientLight intensity={0.3} />
    </group>
  );
};