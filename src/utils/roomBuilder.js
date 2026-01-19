import * as THREE from 'three'

export function createRoom() {
  const room = new THREE.Group()

  // Room dimensions
  const width = 10
  const height = 4
  const depth = 10

  // Material for walls
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8e8e8,
    side: THREE.DoubleSide, // Render both sides for better visibility
    roughness: 0.8,
    metalness: 0.1
  })

  // Floor material
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b7355,
    roughness: 0.9,
    metalness: 0.1
  })

  // Ceiling material
  const ceilingMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    roughness: 0.8,
    metalness: 0.1
  })

  // Create floor
  const floorGeometry = new THREE.PlaneGeometry(width, depth)
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0
  floor.receiveShadow = true
  room.add(floor)

  // Ceiling removed for open view
  // Uncomment below to add ceiling back:
  // const ceilingGeometry = new THREE.PlaneGeometry(width, depth)
  // const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial)
  // ceiling.rotation.x = Math.PI / 2
  // ceiling.position.y = height
  // ceiling.receiveShadow = true
  // room.add(ceiling)

  // Walls removed for open view
  // Uncomment sections below to add walls back:

  // Back wall
  // const backWallGeometry = new THREE.PlaneGeometry(width, height)
  // const backWall = new THREE.Mesh(backWallGeometry, wallMaterial)
  // backWall.position.z = -depth / 2
  // backWall.position.y = height / 2
  // backWall.receiveShadow = true
  // room.add(backWall)

  // Left wall
  // const sideWallGeometry = new THREE.PlaneGeometry(depth, height)
  // const leftWall = new THREE.Mesh(sideWallGeometry, wallMaterial)
  // leftWall.position.x = -width / 2
  // leftWall.position.y = height / 2
  // leftWall.rotation.y = Math.PI / 2
  // leftWall.receiveShadow = true
  // room.add(leftWall)

  // Right wall
  // const rightWall = new THREE.Mesh(sideWallGeometry, wallMaterial)
  // rightWall.position.x = width / 2
  // rightWall.position.y = height / 2
  // rightWall.rotation.y = -Math.PI / 2
  // rightWall.receiveShadow = true
  // room.add(rightWall)

  // Add grid helper for reference (optional, can be removed)
  const gridHelper = new THREE.GridHelper(width, 10, 0x444444, 0x222222)
  gridHelper.position.y = 0.01
  room.add(gridHelper)

  return room
}
