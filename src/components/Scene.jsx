import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { createRoom } from '../utils/roomBuilder'
import { createLightFixture } from '../utils/lightFixture'

function Scene({ lights, selectedLight, onLightClick }) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const cameraRef = useRef(null)
  const controlsRef = useRef(null)
  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())
  const lightObjectsRef = useRef({}) // Map of light IDs to Three.js objects
  const animationFrameRef = useRef(null)
  const [webglError, setWebglError] = useState(null)

  useEffect(() => {
    if (!canvasRef.current) return
    if (sceneRef.current) return // Already initialized, don't recreate!
    if (lights.length === 0) return // Wait for lights to load

    try {
      // Scene setup
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x1a1a1a)
      sceneRef.current = scene

      // Camera setup
      const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
      )
      camera.position.set(8, 6, 8)
      camera.lookAt(0, 0, 0)
      cameraRef.current = camera

      // Renderer setup
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true
      })
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setPixelRatio(window.devicePixelRatio)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      rendererRef.current = renderer

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.maxPolarAngle = Math.PI / 2 - 0.1 // Prevent going below floor
    controlsRef.current = controls

    // Create room
    const room = createRoom()
    scene.add(room)

    // Ambient light for base visibility (increased for better visibility)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    // Add directional light for better depth and shadows
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5)
    directionalLight.position.set(5, 10, 5)
    directionalLight.castShadow = true
    scene.add(directionalLight)

    // Helper function to create text sprite
    const createTextSprite = (text) => {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      canvas.width = 256
      canvas.height = 64

      // Draw text
      context.fillStyle = 'rgba(0, 0, 0, 0.6)'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.font = 'Bold 24px Arial'
      context.fillStyle = 'white'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(text, canvas.width / 2, canvas.height / 2)

      // Create sprite
      const texture = new THREE.CanvasTexture(canvas)
      texture.needsUpdate = true
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture })
      const sprite = new THREE.Sprite(spriteMaterial)
      sprite.scale.set(2, 0.5, 1)
      return sprite
    }


    // Create light cubes during scene initialization
    lights.forEach(light => {
      const { id, name, on, brightness = 100, color = { r: 255, g: 255, b: 255 }, position } = light

      // Cube size: 1 x 1 x 1
      const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
      // Off lights are gray, on lights show their color
      const cubeColor = on ? ((color.r << 16) | (color.g << 8) | color.b) : 0x808080
      const cubeMaterial = new THREE.MeshBasicMaterial({ color: cubeColor })
      const cube = new THREE.Mesh(cubeGeometry, cubeMaterial)
      cube.position.set(position.x, 1, position.z) // Cube center at y=1
      cube.frustumCulled = false
      cube.visible = true
      cube.name = `light_${id}`
      scene.add(cube)

      // Create text label above cube
      const textSprite = createTextSprite(name)
      textSprite.position.set(position.x, 2.0, position.z) // Above the cube
      textSprite.raycast = () => {} // Make sprite non-interactive for raycasting
      scene.add(textSprite)

      lightObjectsRef.current[id] = {
        cube,
        label: textSprite,
        lightData: light
      }
    })

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', handleResize)

    // Ensure pointer events are enabled
    renderer.domElement.style.pointerEvents = 'auto'

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }

      // Clean up all light objects
      Object.values(lightObjectsRef.current).forEach(lightObj => {
        if (lightObj.cube) {
          scene.remove(lightObj.cube)
          lightObj.cube.geometry.dispose()
          lightObj.cube.material.dispose()
        }
        if (lightObj.label) {
          scene.remove(lightObj.label)
          lightObj.label.material.map.dispose()
          lightObj.label.material.dispose()
        }
      })
      lightObjectsRef.current = {}

      if (controls) controls.dispose()
      if (renderer) {
        renderer.dispose()
      }
      sceneRef.current = null
      rendererRef.current = null
      cameraRef.current = null
      controlsRef.current = null
    }
  } catch (error) {
    console.error('WebGL initialization error:', error)
    setWebglError(error.message || 'Failed to initialize 3D renderer')
  }
  }, [onLightClick]) // Keep original dependencies - lights added via guard condition

  // Update selected light highlight
  useEffect(() => {
    Object.entries(lightObjectsRef.current).forEach(([lightId, lightObj]) => {
      const isSelected = selectedLight?.id === lightId

      // Add scale effect for selected cube
      if (lightObj.cube) {
        if (isSelected) {
          lightObj.cube.scale.set(1.2, 1.2, 1.2)
        } else {
          lightObj.cube.scale.set(1, 1, 1)
        }
      }
    })
  }, [selectedLight])

  if (webglError) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#1a1a1a',
        color: '#fff',
        padding: '40px',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#ff6b6b', marginBottom: '20px' }}>WebGL Not Available</h1>
        <p style={{ marginBottom: '20px', maxWidth: '600px' }}>
          Your browser cannot create a 3D rendering context. This app requires WebGL to display 3D graphics.
        </p>
        <div style={{
          background: 'rgba(255, 107, 107, 0.1)',
          border: '1px solid #ff6b6b',
          borderRadius: '8px',
          padding: '20px',
          maxWidth: '600px',
          textAlign: 'left'
        }}>
          <h3 style={{ marginTop: 0 }}>How to fix:</h3>
          <ol style={{ paddingLeft: '20px' }}>
            <li>Go to <code>chrome://settings/system</code></li>
            <li>Enable "Use graphics acceleration when available"</li>
            <li>Restart your browser</li>
          </ol>
          <p style={{ marginTop: '20px' }}>
            Or visit <a href="https://get.webgl.org/" target="_blank" rel="noopener noreferrer" style={{ color: '#64b5f6' }}>get.webgl.org</a> to test WebGL support
          </p>
        </div>
        <p style={{ marginTop: '20px', fontSize: '14px', color: '#888' }}>
          Error: {webglError}
        </p>
      </div>
    )
  }

  // Handle clicks via React onClick (onMouseMove/Down/Up don't work in this Chrome)
  const handleCanvasClick = (event) => {
    if (!sceneRef.current || !cameraRef.current || Object.keys(lightObjectsRef.current).length === 0) {
      return
    }

    // Calculate mouse position in normalized device coordinates
    mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1
    mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1

    // Update raycaster
    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current)

    // Check for intersections with light cubes only (sprites are non-interactive)
    const lightCubes = Object.values(lightObjectsRef.current).map(obj => obj.cube)
    const intersects = raycasterRef.current.intersectObjects(lightCubes)

    if (intersects.length > 0) {
      // Find which light was clicked
      for (const [lightId, lightObj] of Object.entries(lightObjectsRef.current)) {
        if (intersects[0].object === lightObj.cube) {
          onLightClick(lightId)
          break
        }
      }
    } else {
      // Clicked on empty space - close panel
      onLightClick(null)
    }
  }

  return <canvas ref={canvasRef} onClick={handleCanvasClick} style={{ cursor: 'pointer' }} />
}

export default Scene
