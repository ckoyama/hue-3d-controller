import * as THREE from 'three'

export function createLightFixture(lightData) {
  const group = new THREE.Group()

  const { id, name, on, brightness = 100, color = { r: 255, g: 255, b: 255 }, position = { x: 0, y: 2, z: 0 } } = lightData

  console.log('Creating light fixture:', id, 'on:', on, 'brightness:', brightness, 'color:', color, 'position:', position)

  // Position the group at the light position FIRST
  group.position.set(position.x, position.y, position.z)

  // HUGE CUBE representation for light - should be impossible to miss
  const cubeGeometry = new THREE.BoxGeometry(2, 3, 2)
  const cubeMaterial = new THREE.MeshBasicMaterial({
    color: 0xff00ff, // BRIGHT MAGENTA
  })
  const cube = new THREE.Mesh(cubeGeometry, cubeMaterial)

  // Set cube position RELATIVE to group (local coordinates)
  cube.position.set(0, 1.5, 0)
  cube.frustumCulled = false
  cube.visible = true

  // Add cube to group
  group.add(cube)

  console.log('Created cube - group world pos:', group.position, 'cube local pos:', cube.position)

  // Point light for illumination
  if (on) {
    const pointLight = new THREE.PointLight(
      rgbToHex(color.r, color.g, color.b),
      (brightness / 100) * 3,
      10,
      2
    )
    pointLight.position.y = 1.0
    group.add(pointLight)
  }

  // Store references for updates
  group.lightData = lightData
  group.bulb = cube // Use cube as the main visual
  group.clickable = cube // Make the cube clickable

  // Add name label (optional, for debugging)
  group.name = `light_${id}`

  console.log('Light fixture created:', id, 'total children:', group.children.length, 'visible:', group.visible)
  group.children.forEach((child, i) => {
    console.log(`  Child ${i}:`, child.type, 'visible:', child.visible, 'position:', child.position)
  })

  return group
}

export function updateLightFixture(group, lightData) {
  const { on, brightness = 100, color = { r: 255, g: 255, b: 255 } } = lightData

  // Update cube color
  if (group.bulb && group.bulb.material) {
    group.bulb.material.color.setHex(on ? rgbToHex(color.r, color.g, color.b) : 0xff00ff)
  }

  // Update point light
  const existingPointLight = group.children.find(child => child instanceof THREE.PointLight)
  if (existingPointLight) {
    group.remove(existingPointLight)
  }

  if (on) {
    const pointLight = new THREE.PointLight(
      rgbToHex(color.r, color.g, color.b),
      (brightness / 100) * 3,
      10,
      2
    )
    pointLight.position.y = 1.0
    group.add(pointLight)
  }

  group.lightData = lightData
}

function rgbToHex(r, g, b) {
  return (r << 16) | (g << 8) | b
}
