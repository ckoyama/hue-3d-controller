# Hue 3D Controller

A 3D room visualization for controlling Philips Hue lights. Built with React and Three.js.

## Features

- 3D room environment with interactive light fixtures
- Click lights to control them individually
- Adjust brightness, color, and on/off state
- Real-time synchronization with Philips Hue Bridge
- Visual feedback showing actual light states

## Setup

### Prerequisites

- Node.js 18+ and npm
- Philips Hue Bridge on your local network
- Hue Bridge API key (application key)

### Getting Your Hue Bridge API Key

1. Find your bridge IP address (check your router or use the Hue app)
2. Press the physical button on your Hue Bridge
3. Within 30 seconds, make a POST request:
   ```bash
   curl -X POST https://<bridge-ip>/api \
     -k \
     -H "Content-Type: application/json" \
     -d '{"devicetype":"hue-3d-controller#desktop"}'
   ```
4. Copy the returned username - this is your API key

### Installation

1. Install dependencies:
   ```bash
   cd hue-3d-controller
   npm install
   ```

2. Configure your Hue Bridge:
   - Open `vite.config.js`
   - Replace `YOUR_BRIDGE_IP` with your bridge's IP address

3. Set your API key:
   - Open `src/services/hueService.js`
   - Replace `'your-api-key-here'` in the `getHeaders()` method with your actual API key

### Running the App

```bash
npm run dev
```

Open your browser to `http://localhost:3000`

## Usage

- **Navigate**: Click and drag to orbit around the room
- **Zoom**: Scroll to zoom in/out
- **Select Light**: Click on any light fixture in the 3D scene
- **Control Panel**: When a light is selected, use the panel on the right to:
  - Toggle on/off
  - Adjust brightness
  - Change color

## Customization

### Light Positions

By default, lights are positioned in a grid. To customize positions:

1. Edit the `getMockLights()` function in `src/App.jsx` to set custom positions
2. Or modify `getDefaultPosition()` in `src/services/hueService.js` to change the auto-layout

### Room Dimensions

Edit `src/utils/roomBuilder.js` to customize:
- Room size (width, height, depth)
- Wall colors and materials
- Floor and ceiling appearance

### Future Enhancements

- Import custom 3D room models (GLTF/FBX)
- Drag-and-drop light positioning
- Scene presets
- Animation and effects
- Multi-room support

## Architecture

```
src/
├── components/
│   ├── Scene.jsx              # Three.js 3D scene
│   └── LightControlPanel.jsx  # UI for light controls
├── services/
│   └── hueService.js          # Hue Bridge API integration
├── utils/
│   ├── roomBuilder.js         # 3D room construction
│   └── lightFixture.js        # Light fixture 3D models
├── App.jsx                    # Main application
└── main.jsx                   # Entry point
```

## Technologies

- **React** - UI framework
- **Three.js** - 3D rendering
- **Vite** - Build tool
- **Philips Hue API v2** - Smart light control

## Troubleshooting

### Lights not appearing

- Check that your Hue Bridge IP and API key are correctly configured
- Verify the bridge is reachable: `ping <bridge-ip>`
- Check browser console for errors

### CORS errors

- The Vite proxy should handle CORS. Ensure `vite.config.js` has correct bridge IP
- Make sure you're accessing via `localhost:3000`, not `127.0.0.1`

### Lights not responding to controls

- Verify your API key has the correct permissions
- Check that the lights are powered on and reachable from the Hue app
- Look for API errors in the browser console

## License

MIT
