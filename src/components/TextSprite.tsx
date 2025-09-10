import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three/webgpu'
import { NodeMaterial } from 'three/webgpu'
import {
  add,
  div,
  mul,
  positionLocal,
  texture,
  uv,
  vec4,
} from 'three/tsl'

interface TextSpriteProps {
  text: string
  position: [number, number, number]
  fontSize?: number
  color?: string
  backgroundColor?: string
  opacity?: number
  width?: number
  bendAmount?: number
}

export const TextSprite: React.FC<TextSpriteProps> = ({
  text,
  position,
  fontSize = 32,
  color = 'white',
  backgroundColor = 'rgba(0, 0, 0, 0.85)',
  opacity = 1,
  width = 1.8,
  bendAmount = 0.1
}) => {
  const meshRef = useRef<THREE.Mesh>(null)

  const textTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')!
    
    // Set canvas size
    canvas.width = 512
    canvas.height = 128
    
    // Configure text
    context.font = `bold ${fontSize}px -apple-system, system-ui, sans-serif`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    
    // Draw background
    context.fillStyle = backgroundColor
    context.roundRect(10, 20, canvas.width - 20, canvas.height - 40, 8)
    context.fill()
    
    // Draw text
    context.fillStyle = color
    context.fillText(text, canvas.width / 2, canvas.height / 2)
    
    // Create texture
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    
    return tex
  }, [text, fontSize, color, backgroundColor])

  // Create curved material using TSL shaders - same as image bending
  const curvedMaterial = useMemo(() => {
    const material = new NodeMaterial()

    // Vertex shader: Apply cylindrical bending - same as images
    const localPos = positionLocal
    const bendStrength = mul(bendAmount, 2.0)
    const normalizedX = div(localPos.x, width * 0.5)
    const curvature = mul(mul(normalizedX, normalizedX), bendStrength)
    const bentZ = add(localPos.z, curvature) // Same direction as images

    material.positionNode = vec4(localPos.x, localPos.y, bentZ, localPos.w)

    // Fragment shader: Apply texture with opacity
    const uvCoords = uv()
    const textColor = texture(textTexture, uvCoords)
    
    material.colorNode = mul(textColor, opacity)
    material.transparent = true
    material.side = THREE.DoubleSide
    material.depthTest = false

    return material
  }, [textTexture, opacity, width, bendAmount])

  useFrame(() => {
    if (meshRef.current) {
      // Make the sprite face the camera but maintain correct text orientation
      meshRef.current.lookAt(0, meshRef.current.position.y, 0)
      // Flip the mesh 180 degrees on Y axis to correct the backwards text
      meshRef.current.rotation.y += Math.PI
    }
  })

  return (
    <mesh 
      ref={meshRef} 
      position={position}
      material={curvedMaterial}
    >
      <planeGeometry args={[width, 0.3, 32, 8]} />
    </mesh>
  )
}