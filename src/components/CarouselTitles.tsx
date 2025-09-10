import { useEffect, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three/webgpu'

interface CarouselTitlesProps {
  titles: string[]
  currentIndex: number
  radius: number
  imageHeight: number
  rotation: number
}

export const CarouselTitles: React.FC<CarouselTitlesProps> = ({
  titles,
  currentIndex,
  radius,
  imageHeight,
  rotation
}) => {
  const { camera, size } = useThree()
  const [titlePositions, setTitlePositions] = useState<{ x: number; y: number; opacity: number; title: string }[]>([])

  useFrame(() => {
    const positions = titles.map((title, index) => {
      // Calculate the angle for this image based on rotation
      const baseAngle = (index * Math.PI * 2) / titles.length
      const angle = baseAngle + rotation
      
      // Calculate 3D position
      const x = Math.sin(angle) * radius
      const z = Math.cos(angle) * radius
      const y = -imageHeight / 2 - 0.5

      // Create vector and project to screen
      const vector = new THREE.Vector3(x, y, z)
      vector.project(camera)

      // Convert to screen coordinates
      const screenX = (vector.x * 0.5 + 0.5) * size.width
      const screenY = (1 - (vector.y * 0.5 + 0.5)) * size.height

      // Calculate opacity based on position
      let distance = Math.abs(index - currentIndex)
      if (distance > titles.length / 2) {
        distance = titles.length - distance
      }

      let opacity = 0
      if (vector.z < 1) { // Only show if in front of camera
        if (distance === 0) opacity = 1
        else if (distance === 1) opacity = 0.8
        else if (distance === 2) opacity = 0.5
        else opacity = 0.2
      }

      return { x: screenX, y: screenY, opacity, title }
    })

    setTitlePositions(positions)
  })

  return (
    <>
      {titlePositions.map((pos, i) => (
        pos.opacity > 0 && (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              transform: 'translate(-50%, -50%)',
              background: 'rgba(0, 0, 0, 0.85)',
              color: 'white',
              padding: '6px 14px',
              borderRadius: '4px',
              fontSize: '13px',
              fontWeight: '600',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              whiteSpace: 'nowrap',
              opacity: pos.opacity,
              transition: 'opacity 0.2s ease',
              pointerEvents: 'none',
              userSelect: 'none',
              zIndex: 10,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
            }}
          >
            {pos.title}
          </div>
        )
      ))}
    </>
  )
}