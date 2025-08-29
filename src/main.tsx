import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Failed to find the root element')
}

// Validate WebGPU support before rendering
const validateWebGPUSupport = async (): Promise<boolean> => {
  if (!navigator.gpu) {
    console.warn(
      'WebGPU not available - enable in chrome://flags/#enable-unsafe-webgpu'
    )
    return false
  }

  try {
    const adapter = await navigator.gpu.requestAdapter({
      powerPreference: 'high-performance',
      forceFallbackAdapter: false,
    })

    if (!adapter) return false

    const device = await adapter.requestDevice()
    if (!device) return false

    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgpu')

    canvas.remove()

    return !!(context && adapter && device)
  } catch (error) {
    console.warn('WebGPU validation failed:', error)
    return false
  }
}

// Create root once
const root = ReactDOM.createRoot(rootElement)

// Validate first, then render only once
validateWebGPUSupport()
  .then((supported) => {
    root.render(
      <React.StrictMode>
        <App webGPUSupported={supported} />
      </React.StrictMode>
    )
  })
  .catch(() => {
    root.render(
      <React.StrictMode>
        <App webGPUSupported={false} />
      </React.StrictMode>
    )
  })
