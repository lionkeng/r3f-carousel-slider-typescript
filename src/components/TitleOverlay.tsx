import { useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three/webgpu'

interface TitleOverlayProps {
  titles: string[]
  currentIndex: number
  radius: number
  imageHeight: number
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  titles,
  currentIndex,
  radius,
  imageHeight,
}) => {
  const { camera, gl } = useThree()
  const [positions, setPositions] = useState<{ x: number; y: number; opacity: number }[]>([])

  useEffect(() => {
    const updatePositions = () => {
      const newPositions = titles.map((_, index) => {
        const angle = (index * Math.PI * 2) / titles.length
        const x = Math.sin(angle) * radius
        const z = Math.cos(angle) * radius
        const y = -imageHeight / 2 - 0.5

        // Create 3D position
        const pos3D = new THREE.Vector3(x, y, z)
        
        // Project to screen coordinates
        pos3D.project(camera)
        
        // Convert to pixel coordinates
        const widthHalf = gl.domElement.clientWidth / 2
        const heightHalf = gl.domElement.clientHeight / 2
        
        const screenX = pos3D.x * widthHalf + widthHalf
        const screenY = -(pos3D.y * heightHalf) + heightHalf

        // Calculate opacity based on distance from current index
        let distance = Math.abs(index - currentIndex)
        if (distance > titles.length / 2) {
          distance = titles.length - distance
        }
        
        let opacity = 1
        if (distance === 0) opacity = 1
        else if (distance === 1) opacity = 0.7
        else opacity = 0.3

        // Hide if behind camera
        if (pos3D.z > 1) opacity = 0

        return { x: screenX, y: screenY, opacity }
      })
      
      setPositions(newPositions)
    }

    updatePositions()
    
    // Update on camera movement
    const handleUpdate = () => updatePositions()
    camera.addEventListener('change', handleUpdate)
    
    return () => {
      camera.removeEventListener('change', handleUpdate)
    }
  }, [titles, currentIndex, radius, imageHeight, camera, gl])

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      {titles.map((title, index) => (
        <div
          key={`${title}-${index}`}
          style={{
            position: 'absolute',
            left: `${positions[index]?.x || 0}px`,
            top: `${positions[index]?.y || 0}px`,
            transform: 'translate(-50%, -50%)',
            opacity: positions[index]?.opacity || 0,
            transition: 'opacity 0.3s ease',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: '600',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            whiteSpace: 'nowrap',
            maxWidth: '200px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.4)',
          }}
        >
          {title}
        </div>
      ))}
    </div>
  )
}