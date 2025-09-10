import { useThree } from '@react-three/fiber'
import { Suspense, lazy } from 'react'
import { Color } from 'three/webgpu'
import { useControls } from 'leva'

// Lazy load ImageCarousel for better code splitting
const ImageCarousel = lazy(() =>
  import('./ImageCarousel').then((module) => ({
    default: module.ImageCarousel,
  }))
)

export const Experience: React.FC = () => {
  const { scene } = useThree()

  const controls = useControls({
    // Carousel settings
    radius: { value: 4.5, min: 3, max: 12, step: 0.1 },

    // Image settings
    imageWidth: { value: 1.9, min: 1, max: 8, step: 0.1 },
    imageHeight: { value: 1.4, min: 1, max: 10, step: 0.1 },

    // Visual settings
    cornerRadius: { value: 0.05, min: 0, max: 0.5, step: 0.01 },
    bendAmount: { value: 0.1, min: 0, max: 2, step: 0.05 },
    backgroundColor: '#e2e2e2',

    // Opacity settings
    centerOpacity: { value: 1.0, min: 0.1, max: 1.0, step: 0.05 },
    adjacentOpacity: { value: 0.9, min: 0.1, max: 1.0, step: 0.05 },
    farOpacity: { value: 0.8, min: 0.0, max: 1.0, step: 0.05 },

    // Physics settings
    friction: { value: 90, min: 80, max: 99, step: 1 },
    wheelSensitivity: { value: 100, min: 1, max: 500, step: 5 },
    dragSensitivity: { value: 300, min: 1, max: 1000, step: 10 },
    enableSnapping: true,
  })

  const sampleImages = [
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/Twilight-4-Wendell-Falls-smaller_K8egaIBUJAr88rHp',
      title: 'Twilight at Wendell Falls',
    },
    {
      url: 'https://res.cloudinary.com/renderinghouse/image/upload/w_400/app/garmanhomes/assets/custom/A0383_N96_1W4T9Zi0PSPFunHE_p5CrzRsb454wpmuJ',
      title: 'Nature meets modernity',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/LunarLanding_efLRL2WVBRlPhnt6',
      title: 'Playground and Park',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/Wendell%20Falls%20-%20AVID%20Trails%20-%20TORC%20-%2019_SmjeUnPVMbfVL4Js',
      title: 'AVID Trails at Wendell Falls',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/the-grove-4_CBb0FDmeWa9JIxoh',
      title: 'The Grove',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/Rocky%20Falls%20overlook_9kJ6OiERh20y9GiW',
      title: 'Rocky Falls Overlook',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/WF_2015PhotoShoot_9974wip2_sMM811CXFQ1hCGrp',
      title: 'Wendell Falls Community',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/WF_2015PhotoShoot_9527_O0NHHVM8d4TbA5vs',
      title: 'Clubhouse',
    },
    {
      url: 'https://res.cloudinary.com/anewgo/image/upload/w_400/app/garmanhomes/media/VIP-6556_guu1HjxnrckFKBqY',
      title: 'VIP Experience',
    },
  ]

  // const sampleImages: string[] = [
  //   "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop&sat=-100",
  //   "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=1000&fit=crop",
  //   "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=1000&fit=crop",
  // ];

  // Update scene background color
  scene.background = new Color(controls.backgroundColor)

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
  )
}
