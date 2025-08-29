import { useThree } from "@react-three/fiber";
import { Suspense, lazy } from "react";
import { Color } from "three/webgpu";
import type { CarouselControls } from "../types";

// Lazy load ImageCarousel for better code splitting
const ImageCarousel = lazy(() => 
  import("./ImageCarousel").then(module => ({ default: module.ImageCarousel }))
);

// Default controls that work in both dev and production
const useCarouselControls = (): CarouselControls => {
  // Return static default values to avoid hook violations
  // Leva integration can be added later as a separate optional component
  return {
    radius: 4.5,
    imageWidth: 1.9,
    imageHeight: 1.4,
    cornerRadius: 0.05,
    bendAmount: 0.1,
    backgroundColor: "#e2e2e2",
    centerOpacity: 1.0,
    adjacentOpacity: 0.9,
    farOpacity: 0.8,
    friction: 90,
    wheelSensitivity: 100,
    dragSensitivity: 300,
    enableSnapping: true,
  };
};

export const Experience: React.FC = () => {
  const { scene } = useThree();
  const controls = useCarouselControls();

  const sampleImages: string[] = [
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop&sat=-100",
    "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=1000&fit=crop",
  ];

  // Update scene background color
  scene.background = new Color(controls.backgroundColor);

  return (
    <>
      <Suspense
        fallback={
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="gray" />
          </mesh>
        }
      >
        <ImageCarousel
          images={sampleImages}
          radius={controls.radius}
          imageWidth={controls.imageWidth}
          imageHeight={controls.imageHeight}
          cornerRadius={controls.cornerRadius}
          bendAmount={controls.bendAmount}
          centerOpacity={controls.centerOpacity}
          adjacentOpacity={controls.adjacentOpacity}
          farOpacity={controls.farOpacity}
          friction={(controls as any).friction / 100}
          wheelSensitivity={controls.wheelSensitivity}
          dragSensitivity={controls.dragSensitivity}
          enableSnapping={controls.enableSnapping}
        />
      </Suspense>
    </>
  );
};