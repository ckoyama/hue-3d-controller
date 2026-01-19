import { useState } from 'react'
import './LightControlPanel.css'

function LightControlPanel({ light, onUpdate, onClose }) {
  const [localBrightness, setLocalBrightness] = useState(light.brightness)
  const [localColor, setLocalColor] = useState(light.color)

  const handleToggle = () => {
    onUpdate(light.id, { on: !light.on })
  }

  const handleBrightnessChange = (e) => {
    const value = parseInt(e.target.value)
    setLocalBrightness(value)
  }

  const handleBrightnessRelease = () => {
    onUpdate(light.id, { brightness: localBrightness })
  }

  const handleColorChange = (e) => {
    const hex = e.target.value
    const rgb = hexToRgb(hex)
    setLocalColor(rgb)
    onUpdate(light.id, { color: rgb })
  }

  const rgbToHex = (r, g, b) => {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }).join('')
  }

  return (
    <div className="light-control-panel">
      <div className="panel-header">
        <h2>{light.name}</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="panel-content">
        <div className="control-group">
          <label>Power</label>
          <button
            className={`toggle-btn ${light.on ? 'on' : 'off'}`}
            onClick={handleToggle}
          >
            {light.on ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label>Brightness</label>
          <input
            type="range"
            min="1"
            max="100"
            value={localBrightness}
            onChange={handleBrightnessChange}
            onMouseUp={handleBrightnessRelease}
            onTouchEnd={handleBrightnessRelease}
            disabled={!light.on}
            className="slider"
          />
          <span className="value">{localBrightness}%</span>
        </div>

        <div className="control-group">
          <label>Color</label>
          <input
            type="color"
            value={rgbToHex(localColor.r, localColor.g, localColor.b)}
            onChange={handleColorChange}
            disabled={!light.on}
            className="color-picker"
          />
        </div>

        <div className="light-info">
          <p><strong>ID:</strong> {light.id}</p>
          <p><strong>Position:</strong> ({light.position.x}, {light.position.y}, {light.position.z})</p>
        </div>
      </div>
    </div>
  )
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 255, g: 255, b: 255 }
}

export default LightControlPanel
