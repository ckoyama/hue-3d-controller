/**
 * Hue API Service - v1 API
 * Handles communication with Philips Hue Bridge v1 API
 */

class HueService {
  constructor() {
    this.baseUrl = '/api/hue'
  }

  /**
   * Get all lights from the bridge
   */
  async getLights() {
    try {
      const response = await fetch(`${this.baseUrl}/lights`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Transform v1 API response to our app format
      return Object.entries(data).map(([id, light], index) =>
        this.transformLight(id, light, index)
      )
    } catch (error) {
      console.error('Failed to fetch lights:', error)
      throw error
    }
  }

  /**
   * Get a single light by ID
   */
  async getLight(lightId) {
    try {
      const response = await fetch(`${this.baseUrl}/lights/${lightId}`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return this.transformLight(lightId, data)
    } catch (error) {
      console.error(`Failed to fetch light ${lightId}:`, error)
      throw error
    }
  }

  /**
   * Update a light's state
   */
  async updateLight(lightId, updates) {
    try {
      const payload = this.transformToHueFormat(updates)

      const response = await fetch(`${this.baseUrl}/lights/${lightId}/state`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`Failed to update light ${lightId}:`, error)
      throw error
    }
  }

  /**
   * Transform Hue API v1 light data to our app format
   */
  transformLight(id, hueLight, index = 0) {
    const { name, state } = hueLight

    // Convert XY color to RGB
    let rgb = { r: 255, g: 255, b: 255 }
    if (state.colormode === 'xy' && state.xy) {
      rgb = this.xyToRgb(state.xy[0], state.xy[1], state.bri || 254)
    } else if (state.colormode === 'ct' && state.ct) {
      rgb = this.colorTempToRgb(state.ct)
    } else if (state.colormode === 'hs' && state.hue !== undefined && state.sat !== undefined) {
      rgb = this.hsbToRgb(state.hue, state.sat, state.bri || 254)
    }

    // Position lights in a grid for demo (you'll want to customize this)
    const position = this.getDefaultPosition(index)

    return {
      id,
      name: name || `Light ${id}`,
      on: state.on || false,
      brightness: Math.round((state.bri / 254) * 100),
      color: rgb,
      position,
      reachable: state.reachable !== false,
      // Store original data for advanced features
      _hueData: hueLight
    }
  }

  /**
   * Transform our app format to Hue API v1 format
   */
  transformToHueFormat(updates) {
    const payload = {}

    if (updates.on !== undefined) {
      payload.on = updates.on
    }

    if (updates.brightness !== undefined) {
      payload.bri = Math.round((updates.brightness / 100) * 254)
    }

    if (updates.color !== undefined) {
      const xy = this.rgbToXy(updates.color.r, updates.color.g, updates.color.b)
      payload.xy = [xy.x, xy.y]
    }

    return payload
  }

  /**
   * Convert XY color to RGB
   */
  xyToRgb(x, y, brightness = 254) {
    const z = 1.0 - x - y
    const Y = brightness / 254
    const X = (Y / y) * x
    const Z = (Y / y) * z

    // Convert XYZ to RGB
    let r = X * 1.656492 - Y * 0.354851 - Z * 0.255038
    let g = -X * 0.707196 + Y * 1.655397 + Z * 0.036152
    let b = X * 0.051713 - Y * 0.121364 + Z * 1.011530

    // Apply gamma correction
    r = r <= 0.0031308 ? 12.92 * r : (1.0 + 0.055) * Math.pow(r, (1.0 / 2.4)) - 0.055
    g = g <= 0.0031308 ? 12.92 * g : (1.0 + 0.055) * Math.pow(g, (1.0 / 2.4)) - 0.055
    b = b <= 0.0031308 ? 12.92 * b : (1.0 + 0.055) * Math.pow(b, (1.0 / 2.4)) - 0.055

    // Clamp and scale to 0-255
    return {
      r: Math.max(0, Math.min(255, Math.round(r * 255))),
      g: Math.max(0, Math.min(255, Math.round(g * 255))),
      b: Math.max(0, Math.min(255, Math.round(b * 255)))
    }
  }

  /**
   * Convert RGB to XY color
   */
  rgbToXy(r, g, b) {
    // Normalize to 0-1
    r = r / 255
    g = g / 255
    b = b / 255

    // Apply gamma correction
    r = (r > 0.04045) ? Math.pow((r + 0.055) / (1.0 + 0.055), 2.4) : (r / 12.92)
    g = (g > 0.04045) ? Math.pow((g + 0.055) / (1.0 + 0.055), 2.4) : (g / 12.92)
    b = (b > 0.04045) ? Math.pow((b + 0.055) / (1.0 + 0.055), 2.4) : (b / 12.92)

    // Convert RGB to XYZ
    const X = r * 0.664511 + g * 0.154324 + b * 0.162028
    const Y = r * 0.283881 + g * 0.668433 + b * 0.047685
    const Z = r * 0.000088 + g * 0.072310 + b * 0.986039

    // Convert XYZ to xy
    const sum = X + Y + Z
    if (sum === 0) {
      return { x: 0, y: 0 }
    }

    return {
      x: X / sum,
      y: Y / sum
    }
  }

  /**
   * Convert HSB to RGB (for hue/saturation color mode)
   */
  hsbToRgb(hue, sat, bri) {
    // Normalize hue (0-65535 to 0-360), sat (0-254 to 0-1), bri (0-254 to 0-1)
    const h = (hue / 65535) * 360
    const s = sat / 254
    const v = bri / 254

    const c = v * s
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
    const m = v - c

    let r, g, b
    if (h >= 0 && h < 60) {
      r = c; g = x; b = 0
    } else if (h >= 60 && h < 120) {
      r = x; g = c; b = 0
    } else if (h >= 120 && h < 180) {
      r = 0; g = c; b = x
    } else if (h >= 180 && h < 240) {
      r = 0; g = x; b = c
    } else if (h >= 240 && h < 300) {
      r = x; g = 0; b = c
    } else {
      r = c; g = 0; b = x
    }

    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((b + m) * 255)
    }
  }

  /**
   * Convert color temperature (mirek) to RGB
   */
  colorTempToRgb(mirek) {
    // Convert mirek to kelvin
    const kelvin = 1000000 / mirek

    // Simplified color temperature conversion
    let r, g, b

    // Red
    if (kelvin <= 6600) {
      r = 255
    } else {
      r = 329.698727446 * Math.pow(kelvin / 100 - 60, -0.1332047592)
      r = Math.max(0, Math.min(255, r))
    }

    // Green
    if (kelvin <= 6600) {
      g = 99.4708025861 * Math.log(kelvin / 100) - 161.1195681661
    } else {
      g = 288.1221695283 * Math.pow(kelvin / 100 - 60, -0.0755148492)
    }
    g = Math.max(0, Math.min(255, g))

    // Blue
    if (kelvin >= 6600) {
      b = 255
    } else if (kelvin <= 1900) {
      b = 0
    } else {
      b = 138.5177312231 * Math.log(kelvin / 100 - 10) - 305.0447927307
      b = Math.max(0, Math.min(255, b))
    }

    return {
      r: Math.round(r),
      g: Math.round(g),
      b: Math.round(b)
    }
  }

  /**
   * Get default position for light (grid layout on floor)
   */
  getDefaultPosition(index) {
    const positions = [
      { x: -3, y: 0.3, z: 3 },    // Front left
      { x: 0, y: 0.3, z: 0 },     // Center
      { x: 3, y: 0.3, z: -3 },    // Back right
      { x: -3, y: 0.3, z: -3 },   // Back left
      { x: 3, y: 0.3, z: 3 },     // Front right
    ]
    return positions[index % positions.length] || { x: 0, y: 0.3, z: 0 }
  }
}

export const hueService = new HueService()
