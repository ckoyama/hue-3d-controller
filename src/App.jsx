import { useState, useEffect, useCallback } from 'react'
import Scene from './components/Scene'
import LightControlPanel from './components/LightControlPanel'
import LightFooter from './components/LightFooter'
import { hueService } from './services/hueService'
import './App.css'

function App() {
  const [selectedLight, setSelectedLight] = useState(null)
  const [lights, setLights] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLights()
  }, [])

  const loadLights = async () => {
    try {
      const lightData = await hueService.getLights()
      setLights(lightData)
      setLoading(false)
    } catch (error) {
      console.error('Failed to load lights:', error)
      setLoading(false)
      // For now, use mock data if API fails
      setLights(getMockLights())
    }
  }

  const handleLightClick = useCallback((lightId) => {
    if (lightId === null) {
      setSelectedLight(null)
    } else {
      const light = lights.find(l => l.id === lightId)
      setSelectedLight(light)
    }
  }, [lights])

  const handleLightUpdate = async (lightId, updates) => {
    try {
      await hueService.updateLight(lightId, updates)
      // Refetch all lights to get actual current state from API
      const updatedLights = await hueService.getLights()
      setLights(updatedLights)

      // Update selected light if it was the one that changed
      if (selectedLight?.id === lightId) {
        const updatedLight = updatedLights.find(l => l.id === lightId)
        if (updatedLight) {
          setSelectedLight(updatedLight)
        }
      }
    } catch (error) {
      console.error('Failed to update light:', error)
    }
  }

  const handleClosePanel = () => {
    setSelectedLight(null)
  }

  const handleLightToggle = async (lightId, newState) => {
    await handleLightUpdate(lightId, { on: newState })
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        color: '#fff',
        background: '#1a1a1a'
      }}>
        Loading...
      </div>
    )
  }

  return (
    <div className="app">
      <Scene
        key={JSON.stringify(lights.map(l => ({ id: l.id, on: l.on, r: l.color.r, g: l.color.g, b: l.color.b })))}
        lights={lights}
        selectedLight={selectedLight}
        onLightClick={handleLightClick}
      />
      {selectedLight && (
        <LightControlPanel
          light={selectedLight}
          onUpdate={handleLightUpdate}
          onClose={handleClosePanel}
        />
      )}
      <LightFooter
        lights={lights}
        selectedLight={selectedLight}
        onLightClick={handleLightClick}
        onLightToggle={handleLightToggle}
      />
    </div>
  )
}

// Mock data for testing without Hue Bridge
function getMockLights() {
  return [
    {
      id: '1',
      name: 'Desk Light',
      on: true,
      brightness: 80,
      color: { r: 255, g: 200, b: 100 },
      position: { x: -2, y: 2, z: 2 }
    },
    {
      id: '2',
      name: 'Ceiling Light',
      on: true,
      brightness: 100,
      color: { r: 255, g: 255, b: 255 },
      position: { x: 0, y: 3.5, z: 0 }
    },
    {
      id: '3',
      name: 'Corner Light',
      on: false,
      brightness: 50,
      color: { r: 100, g: 150, b: 255 },
      position: { x: 3, y: 2, z: -3 }
    }
  ]
}

export default App
