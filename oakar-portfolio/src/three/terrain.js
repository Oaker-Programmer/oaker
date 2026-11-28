import * as THREE from 'three'

export const ISLAND_RADIUS = 4.3

export function smoothstep(edge0, edge1, value) {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export function groundHeight(x, z) {
  const radius = Math.hypot(x, z)
  const rim = smoothstep(3.45, 4.3, radius)
  const rolling =
    Math.sin(x * 0.78 + 0.4) * Math.cos(z * 0.92 - 0.2) * 0.11 +
    Math.sin(x * 1.6 + z * 1.1) * 0.035
  return rolling - rim * 0.16
}

function makeTopGeometry(radius = ISLAND_RADIUS, rings = 30, segments = 112) {
  const positions = []
  const uvs = []
  const colors = []
  const indices = []
  const color = new THREE.Color()

  // Center vertex
  positions.push(0, groundHeight(0, 0), 0)
  uvs.push(0.5, 0.5)
  color.set('#8c9c6b')
  colors.push(color.r, color.g, color.b)

  for (let ring = 1; ring <= rings; ring += 1) {
    const t = ring / rings
    const ringRadius = radius * Math.pow(t, 0.96)
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2
      const wobble = 1 + Math.sin(angle * 7 + ring * 0.35) * 0.012 + Math.cos(angle * 3 - ring) * 0.01
      const x = Math.cos(angle) * ringRadius * wobble
      const z = Math.sin(angle) * ringRadius * wobble
      const y = groundHeight(x, z)
      positions.push(x, y, z)
      uvs.push(x / (radius * 2) + 0.5, z / (radius * 2) + 0.5)
      const edge = smoothstep(0.55, 1, t)
      const shade = 0.82 + 0.16 * Math.sin(x * 1.2 + z * 0.8) - edge * 0.1
      color.setRGB(shade, shade, shade)
      colors.push(color.r, color.g, color.b)
    }
  }

  const ringOffset = (ring) => 1 + (ring - 1) * segments

  for (let segment = 0; segment < segments; segment += 1) {
    const a = 1 + segment
    const b = 1 + ((segment + 1) % segments)
    indices.push(0, b, a)
  }

  for (let ring = 1; ring < rings; ring += 1) {
    const inner = ringOffset(ring)
    const outer = ringOffset(ring + 1)
    for (let segment = 0; segment < segments; segment += 1) {
      const next = (segment + 1) % segments
      const a = inner + segment
      const b = inner + next
      const c = outer + segment
      const d = outer + next
      indices.push(a, d, c)
      indices.push(a, b, d)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function makeCliffGeometry(radius = ISLAND_RADIUS, levels = 13, segments = 112) {
  const positions = []
  const colors = []
  const uvs = []
  const indices = []
  const color = new THREE.Color()

  for (let level = 0; level <= levels; level += 1) {
    const t = level / levels
    const y = -0.02 - Math.pow(t, 1.22) * 3.1
    const taper = 1 - t * 0.52
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2
      const jag =
        1 +
        Math.sin(angle * 5 + t * 9.2) * 0.045 +
        Math.cos(angle * 11 - t * 3.4) * 0.026 +
        Math.sin(angle * 17 + t * 18) * 0.012
      const ringRadius = radius * taper * jag
      const x = Math.cos(angle) * ringRadius + Math.sin(t * 2.1) * 0.12
      const z = Math.sin(angle) * ringRadius
      positions.push(x, y + Math.sin(angle * 3 + t * 2) * 0.04, z)
      uvs.push((segment / segments) * 4, t * 4)
      const strata = Math.sin(t * 20 + angle * 2.5) * 0.055
      const topLight = (1 - t) * 0.15
      const shade = 0.48 + strata + topLight
      color.setRGB(shade * 0.96, shade * 0.88, shade * 0.76)
      colors.push(color.r, color.g, color.b)
    }
  }

  for (let level = 0; level < levels; level += 1) {
    for (let segment = 0; segment < segments; segment += 1) {
      const next = (segment + 1) % segments
      const a = level * segments + segment
      const b = level * segments + next
      const c = (level + 1) * segments + segment
      const d = (level + 1) * segments + next
      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function makeIslandGeometries() {
  return {
    top: makeTopGeometry(),
    cliff: makeCliffGeometry(),
  }
}

export function makeTerrainGeometry() {
  return makeTopGeometry()
}

export function seededPoints(count, seed = 1) {
  let state = seed
  const random = () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, random)
}
