import './LightFooter.css'

function LightFooter({ lights, selectedLight, onLightClick, onLightToggle }) {
  const handleToggle = (e, lightId, currentState) => {
    e.stopPropagation() // Prevent opening the control panel
    onLightToggle(lightId, !currentState)
  }

  return (
    <div className="light-footer">
      {lights.map(light => {
        const isSelected = selectedLight?.id === light.id
        const statusColor = light.on
          ? `rgb(${light.color.r}, ${light.color.g}, ${light.color.b})`
          : 'rgb(128, 128, 128)'

        return (
          <div
            key={light.id}
            className={`light-item ${isSelected ? 'selected' : ''}`}
          >
            <div
              className="light-indicator"
              style={{ backgroundColor: statusColor }}
              onClick={() => onLightClick(light.id)}
            >
              <span className="light-status">{light.on ? 'ON' : 'OFF'}</span>
            </div>
            <div className="light-name" onClick={() => onLightClick(light.id)}>
              {light.name}
            </div>
            <button
              className={`quick-toggle ${light.on ? 'on' : 'off'}`}
              onClick={(e) => handleToggle(e, light.id, light.on)}
            >
              {light.on ? 'Turn Off' : 'Turn On'}
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default LightFooter
