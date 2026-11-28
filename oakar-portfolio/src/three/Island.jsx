import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  ISLAND_RADIUS,
  groundHeight,
  makeIslandGeometries,
  seededPoints,
} from './terrain'
import { getGlowTexture, getGrassTexture, getRockTexture, getSnowTexture, getWoodTexture, mulberry32 } from './textures'
import { Cabin } from './Cabin'
import { Character } from './Character'

function IslandFoundation({ season }) {
  const { top, cliff } = useMemo(() => makeIslandGeometries(), [])
  const grassSource = useMemo(() => {
    return season.snow > 0 ? getSnowTexture() : getGrassTexture(season.key)
  }, [season.key, season.snow])

  const grassMap = useMemo(() => {
    const map = grassSource.clone()
    map.wrapS = THREE.RepeatWrapping
    map.wrapT = THREE.RepeatWrapping
    map.repeat.set(5.8, 5.8)
    map.needsUpdate = true
    return map
  }, [grassSource])

  const rockSource = useMemo(() => getRockTexture(), [])
  const rockMap = useMemo(() => {
    const map = rockSource.clone()
    map.wrapS = THREE.RepeatWrapping
    map.wrapT = THREE.RepeatWrapping
    map.repeat.set(3.5, 3.5)
    map.needsUpdate = true
    return map
  }, [rockSource])

  useEffect(
    () => () => {
      top.dispose()
      cliff.dispose()
      grassMap.dispose()
      rockMap.dispose()
    },
    [top, cliff, grassMap, rockMap],
  )

  return (
    <group>
      <mesh geometry={top} receiveShadow castShadow>
        <meshStandardMaterial
          map={grassMap}
          vertexColors
          color={season.snow ? '#f7fbfb' : '#ffffff'}
          roughness={season.snow ? 0.58 : 0.94}
          metalness={0}
        />
      </mesh>
      <mesh geometry={cliff} castShadow receiveShadow>
        <meshStandardMaterial
          map={rockMap}
          vertexColors
          color="#d2bda0"
          emissive="#2a2016"
          emissiveIntensity={0.26}
          roughness={0.96}
          metalness={0.02}
        />
      </mesh>
      {/* A thin warm soil lip makes the island read as a cross-section. */}
      <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.15, 4.38, 96]} />
        <meshStandardMaterial color={season.snow ? '#cdd9d7' : '#44502f'} roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function GrassField({ season, mobile, seed = 4 }) {
  const mesh = useRef()
  const count = season.snow > 0 ? (mobile ? 90 : 220) : mobile ? 170 : 560

  const geometry = useMemo(() => {
    const positions = []
    const normals = []
    const colors = []
    const indices = []
    const bladeCount = 3
    let vertexOffset = 0
    for (let blade = 0; blade < bladeCount; blade += 1) {
      const angle = (blade / bladeCount) * Math.PI * 2 + 0.4
      const bend = 0.026 + blade * 0.01
      const width = 0.014
      const baseX = Math.cos(angle) * 0.035
      const baseZ = Math.sin(angle) * 0.035
      const tipX = Math.cos(angle) * bend
      const tipZ = Math.sin(angle) * bend
      const sideX = Math.cos(angle + Math.PI / 2) * width
      const sideZ = Math.sin(angle + Math.PI / 2) * width
      positions.push(
        baseX - sideX, 0, baseZ - sideZ,
        baseX + sideX, 0, baseZ + sideZ,
        tipX, 0.13 + blade * 0.036, tipZ,
      )
      normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0)
      indices.push(vertexOffset, vertexOffset + 1, vertexOffset + 2)
      vertexOffset += 3
    }
    const colorsArray = new Float32Array(positions.length).fill(1)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3))
    geo.setIndex(indices)
    return geo
  }, [])

  useEffect(() => {
    if (!mesh.current) return
    const random = mulberry32(seed + (season.snow ? 33 : 0))
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const bladeColors = [season.grass.light, season.grass.base, season.grass.dark]
    for (let index = 0; index < count; index += 1) {
      let x = 0
      let z = 0
      let guard = 0
      do {
        const angle = random() * Math.PI * 2
        const radius = Math.sqrt(random()) * (ISLAND_RADIUS - 0.28)
        x = Math.cos(angle) * radius
        z = Math.sin(angle) * radius
        guard += 1
      } while (
        guard < 18 &&
        (x > -3.25 && x < -0.15 && z > -1.55 && z < 1.5) // keep grass out of the cabin footprint
      )
      dummy.position.set(x, groundHeight(x, z) - 0.008, z)
      dummy.rotation.set((random() - 0.5) * 0.18, random() * Math.PI * 2, (random() - 0.5) * 0.18)
      const scale = 0.72 + random() * 0.72
      dummy.scale.set(scale, scale * (0.7 + random() * 0.55), scale)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
      color.set(bladeColors[index % bladeColors.length])
      color.offsetHSL((random() - 0.5) * 0.025, (random() - 0.5) * 0.08, (random() - 0.5) * 0.06)
      mesh.current.setColorAt(index, color)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [count, season.grass, seed, season.snow])

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, count]}
      frustumCulled={false}
      castShadow={false}
      receiveShadow
    >
      <meshStandardMaterial
        color="#ffffff"
        emissive={season.snow > 0 ? '#43555d' : '#3e512a'}
        emissiveIntensity={0.16}
        roughness={0.92}
        side={THREE.DoubleSide}
        vertexColors
      />
    </instancedMesh>
  )
}

function Flowers({ season, seed = 12 }) {
  const mesh = useRef()
  const count = Math.round((season.key === 'spring' ? 95 : season.key === 'summer' ? 38 : season.key === 'autumn' ? 16 : 0))
  const geometry = useMemo(() => new THREE.SphereGeometry(0.038, 6, 4), [])

  useEffect(() => {
    if (!mesh.current || count === 0) return
    const random = mulberry32(seed)
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let index = 0; index < count; index += 1) {
      const angle = random() * Math.PI * 2
      const radius = 1.2 + random() * 2.8
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      dummy.position.set(x, groundHeight(x, z) + 0.075, z)
      const scale = 0.55 + random() * 1.15
      dummy.scale.set(scale, scale * (0.7 + random() * 0.4), scale)
      dummy.rotation.set(0, random() * Math.PI, 0)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
      color.set(random() > 0.35 ? season.blossom : '#f6f2df')
      color.offsetHSL((random() - 0.5) * 0.03, 0, (random() - 0.5) * 0.06)
      mesh.current.setColorAt(index, color)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [count, season.blossom, seed])

  if (count === 0) return null

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, count]}
      frustumCulled={false}
      castShadow={false}
    >
      <meshStandardMaterial color="#ffffff" roughness={0.8} emissiveIntensity={0.06} />
    </instancedMesh>
  )
}

function RockGarden({ season }) {
  const rockGeometry = useMemo(() => new THREE.DodecahedronGeometry(1, 0), [])
  const rockSource = useMemo(() => getRockTexture(), [])
  const rockTexture = useMemo(() => {
    const map = rockSource.clone()
    map.wrapS = THREE.RepeatWrapping
    map.wrapT = THREE.RepeatWrapping
    map.repeat.set(1.2, 1.2)
    map.needsUpdate = true
    return map
  }, [rockSource])

  useEffect(() => () => rockTexture.dispose(), [rockTexture])

  const rocks = useMemo(() => {
    const random = mulberry32(932)
    return Array.from({ length: 18 }, (_, index) => {
      const angle = random() * Math.PI * 2
      const radius = index < 8 ? 2.1 + random() * 1.7 : 3.3 + random() * 0.78
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      const base = index === 3 ? 0.42 : 0.12 + random() * 0.33
      return {
        x,
        z,
        y: groundHeight(x, z),
        scale: [base * (0.7 + random() * 0.7), base * (0.55 + random() * 0.6), base * (0.7 + random() * 0.7)],
        rotation: [random() * 0.5, random() * Math.PI, random() * 0.5],
        snow: random() > 0.2,
      }
    })
  }, [])

  return (
    <group>
      {rocks.map((rock, index) => (
        <group key={index} position={[rock.x, rock.y, rock.z]} rotation={rock.rotation} scale={rock.scale}>
          <mesh geometry={rockGeometry} castShadow receiveShadow>
            <meshStandardMaterial
              map={rockTexture}
              color={season.snow ? '#929d9d' : '#8f806c'}
              roughness={1}
              flatShading
            />
          </mesh>
          {season.snow > 0 && rock.snow && (
            <mesh position={[0, 0.68, 0]} scale={[0.72, 0.2, 0.72]} castShadow>
              <sphereGeometry args={[1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#eef6f6" roughness={0.72} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

function Shrubs({ season }) {
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 1), [])
  const shrubs = useMemo(() => {
    const random = mulberry32(603)
    return Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2 + random() * 0.24
      const radius = 3.35 + random() * 0.55
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      return {
        x,
        z,
        size: 0.14 + random() * 0.2,
        rotation: random() * Math.PI,
        lean: (random() - 0.5) * 0.5,
      }
    })
  }, [])

  return (
    <group>
      {shrubs.map((shrub, index) => {
        const color = season.snow > 0 ? '#dbe4e5' : season.foliage[index % season.foliage.length]
        return (
          <group
            key={index}
            position={[shrub.x, groundHeight(shrub.x, shrub.z), shrub.z]}
            rotation={[shrub.lean, shrub.rotation, shrub.lean * 0.5]}
            scale={[shrub.size * 1.5, shrub.size, shrub.size * 1.25]}
          >
            <mesh geometry={geometry} castShadow receiveShadow>
              <meshStandardMaterial color={color} roughness={0.94} flatShading />
            </mesh>
            <mesh geometry={geometry} position={[0.55, 0.45, 0.1]} scale={[0.7, 0.65, 0.7]} castShadow>
              <meshStandardMaterial color={color} roughness={0.94} flatShading />
            </mesh>
            <mesh geometry={geometry} position={[-0.5, 0.3, -0.2]} scale={[0.55, 0.45, 0.6]} castShadow>
              <meshStandardMaterial color={color} roughness={0.94} flatShading />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function Tree({ season }) {
  const group = useRef()
  const branch = useRef()
  const woodSource = useMemo(() => getWoodTexture(), [])
  const barkMap = useMemo(() => {
    const map = woodSource.clone()
    map.wrapS = THREE.RepeatWrapping
    map.wrapT = THREE.RepeatWrapping
    map.repeat.set(0.65, 3)
    map.needsUpdate = true
    return map
  }, [woodSource])
  useEffect(() => () => barkMap.dispose(), [barkMap])

  const trunkPosition = useMemo(() => [2.78, groundHeight(2.78, -1.25), -1.25], [])
  const foliage = useMemo(() => {
    const random = mulberry32(72)
    return [
      { p: [-0.35, 2.0, 0.06], s: 0.38 },
      { p: [0.3, 2.15, 0.0], s: 0.3 },
      { p: [-0.12, 2.36, -0.16], s: 0.34 },
      { p: [-0.5, 2.28, -0.08], s: 0.22 },
      { p: [0.52, 1.94, 0.18], s: 0.2 },
      { p: [0.03, 2.62, 0.02], s: 0.24 },
      { p: [-0.78, 2.12, 0.02], s: 0.17 },
      { p: [0.62, 2.25, -0.04], s: 0.16 },
      { p: [-0.27, 1.82, 0.24], s: 0.19 },
      { p: [0.23, 2.44, 0.19], s: 0.15 },
      { p: [-0.62, 1.93, -0.22], s: 0.14 },
    ].map((item) => ({
      ...item,
      rot: random() * Math.PI * 2,
      colorIndex: Math.floor(random() * season.foliage.length),
    }))
  }, [season.foliage])

  useFrame(({ clock }) => {
    if (!group.current) return
    const time = clock.elapsedTime
    group.current.rotation.z = 0.05 + Math.sin(time * 0.32) * 0.012
    group.current.rotation.x = Math.sin(time * 0.24 + 1.4) * 0.007
    if (branch.current) branch.current.rotation.z = Math.sin(time * 0.4 + 0.8) * 0.02
  })

  return (
    <group position={trunkPosition} ref={group}>
      <mesh castShadow receiveShadow position={[0.02, 0.8, 0]} rotation={[0, 0, -0.06]}>
        <cylinderGeometry args={[0.09, 0.17, 1.65, 7]} />
        <meshStandardMaterial map={barkMap} color="#644b34" roughness={0.96} />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.11, 1.52, 0.01]} rotation={[0.1, 0.4, -0.88]}>
        <cylinderGeometry args={[0.054, 0.08, 0.78, 6]} />
        <meshStandardMaterial map={barkMap} color="#5b4330" roughness={0.96} />
      </mesh>
      <mesh ref={branch} castShadow receiveShadow position={[0.17, 1.58, 0.01]} rotation={[0.05, -0.3, 0.78]}>
        <cylinderGeometry args={[0.035, 0.06, 0.58, 6]} />
        <meshStandardMaterial map={barkMap} color="#5f4732" roughness={0.96} />
      </mesh>
      {season.snow === 0 &&
        foliage.map((item, index) => (
          <mesh
            key={index}
            castShadow
            receiveShadow
            position={item.p}
            rotation={[item.rot * 0.2, item.rot, 0]}
            scale={[item.s, item.s * 0.8, item.s]}
          >
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              color={season.foliage[item.colorIndex]}
              emissive={season.foliage[item.colorIndex]}
              emissiveIntensity={0.08}
              roughness={0.94}
              flatShading
            />
          </mesh>
        ))}
      {season.snow > 0 && (
        <group>
          {foliage.slice(0, 5).map((item, index) => (
            <mesh
              key={index}
              castShadow
              position={[item.p[0], item.p[1] + 0.2, item.p[2]]}
              scale={[item.s * 0.72, item.s * 0.16, item.s * 0.72]}
            >
              <sphereGeometry args={[1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#f0f6f6" roughness={0.7} />
            </mesh>
          ))}
          {[1.55, 1.9, 2.3].map((y, index) => (
            <mesh key={y} position={[index * 0.16 - 0.2, y, index % 2 ? 0.03 : -0.03]} scale={[0.08, 0.025, 0.08]}>
              <sphereGeometry args={[1, 6, 4]} />
              <meshStandardMaterial color="#e6efef" roughness={0.7} />
            </mesh>
          ))}
        </group>
      )}
      {season.blossomAmount > 0.55 && (
        <group>
          {Array.from({ length: 18 }, (_, index) => {
            const random = mulberry32(index + 402)
            return (
              <mesh
                key={index}
                position={[
                  -0.8 + random() * 1.6,
                  1.82 + random() * 0.8,
                  -0.3 + random() * 0.6,
                ]}
                scale={0.035 + random() * 0.025}
              >
                <sphereGeometry args={[1, 5, 4]} />
                <meshBasicMaterial color={index % 3 ? season.blossom : '#f8eef0'} />
              </mesh>
            )
          })}
        </group>
      )}
    </group>
  )
}

function PathLanterns({ nightFactor, compact = false }) {
  const glowTexture = useMemo(() => getGlowTexture(), [])
  const lights = useRef([])
  const glows = useRef([])

  const lanterns = useMemo(
    () =>
      [
        [-0.35, 0.92],
        [0.72, 0.5],
      ].map(([x, z]) => ({ x, z, y: groundHeight(x, z) })),
    [],
  )

  useFrame((_, delta) => {
    const target = 0.1 + nightFactor * 0.85
    lights.current.forEach((light) => {
      if (!light) return
      light.intensity = THREE.MathUtils.lerp(light.intensity, 0.2 + target * 1.6, Math.min(1, delta * 2))
    })
    glows.current.forEach((glow) => {
      if (!glow) return
      glow.material.opacity = THREE.MathUtils.lerp(glow.material.opacity, target * 0.42, Math.min(1, delta * 2))
    })
  })

  return (
    <group>
      {lanterns.map((lantern, index) => (
        <group key={index} position={[lantern.x, lantern.y, lantern.z]}>
          <mesh castShadow position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.02, 0.028, 0.5, 6]} />
            <meshStandardMaterial color="#3e2c1c" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.51, 0]}>
            <boxGeometry args={[0.12, 0.15, 0.12]} />
            <meshStandardMaterial
              color="#ffd49a"
              emissive="#ffb762"
              emissiveIntensity={0.3 + nightFactor * 2.2}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[0, 0.595, 0]}>
            <coneGeometry args={[0.1, 0.09, 4]} />
            <meshStandardMaterial color="#362518" roughness={0.9} />
          </mesh>
          <sprite ref={(node) => (glows.current[index] = node)} position={[0, 0.51, 0]} scale={[0.65, 0.65, 1]}>
            <spriteMaterial
              map={glowTexture}
              color="#ffb75d"
              transparent
              opacity={0.08}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <pointLight
            ref={(node) => (lights.current[index] = node)}
            position={[0, 0.52, 0.12]}
            color="#ffb866"
            intensity={0.25}
            distance={2.1}
            decay={2}
            visible={!compact}
          />
        </group>
      ))}
    </group>
  )
}

function StonePath() {
  const material = useMemo(() => {
    const map = getRockTexture().clone()
    map.wrapS = THREE.RepeatWrapping
    map.wrapT = THREE.RepeatWrapping
    map.repeat.set(1, 1)
    map.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map, color: '#ae9e86', roughness: 1 })
  }, [])

  useEffect(() => () => {
    material.map?.dispose()
    material.dispose()
  }, [material])

  const stones = useMemo(() => {
    const points = []
    for (let index = 0; index < 8; index += 1) {
      const t = index / 7
      const x = -0.94 + t * 1.82 + Math.sin(t * 8) * 0.12
      const z = 1.14 - t * 0.4 + Math.cos(t * 6) * 0.16
      points.push({
        x,
        z,
        y: groundHeight(x, z) + 0.01,
        rotation: (index % 3) * 0.6,
        scale: 0.75 + ((index * 7) % 5) * 0.09,
      })
    }
    return points
  }, [])

  return (
    <group>
      {stones.map((stone, index) => (
        <mesh
          key={index}
          position={[stone.x, stone.y, stone.z]}
          rotation={[0, stone.rotation, 0]}
          scale={[stone.scale, 1, stone.scale * 0.72]}
          receiveShadow
        >
          <cylinderGeometry args={[0.21, 0.23, 0.035, 7]} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

function HangingRoots() {
  const roots = useMemo(() => {
    const random = mulberry32(83)
    return Array.from({ length: 7 }, (_, index) => {
      const angle = (index / 7) * Math.PI * 2 + 0.2
      const radius = 3.75 + random() * 0.25
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      const y = groundHeight(x, z) - 0.18
      const length = 0.9 + random() * 1.3
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(x + (random() - 0.5) * 0.32, y - length * 0.36, z + (random() - 0.5) * 0.3),
        new THREE.Vector3(x + (random() - 0.5) * 0.44, y - length * 0.72, z + (random() - 0.5) * 0.4),
        new THREE.Vector3(x + (random() - 0.5) * 0.3, y - length, z + (random() - 0.5) * 0.3),
      ])
      return new THREE.TubeGeometry(curve, 12, 0.012 + random() * 0.015, 4, false)
    })
  }, [])

  return (
    <group>
      {roots.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshStandardMaterial color={index % 2 ? '#4b4330' : '#5d4b33'} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function FloatingRocks({ season }) {
  const group = useRef()
  const rockGeometry = useMemo(() => new THREE.DodecahedronGeometry(1, 0), [])
  const rockMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#887a66', roughness: 1, flatShading: true }), [])
  const rocks = useMemo(() => {
    const random = mulberry32(118)
    return Array.from({ length: 7 }, (_, index) => {
      const angle = (index / 7) * Math.PI * 2 + 0.4
      const radius = 4.9 + random() * 1.8
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius * 0.65 - 0.6,
        y: -0.6 + random() * 2.2,
        scale: 0.09 + random() * 0.24,
        speed: 0.2 + random() * 0.35,
        phase: random() * Math.PI * 2,
        spin: random() * 0.3,
      }
    })
  }, [])

  useFrame(({ clock }) => {
    if (!group.current) return
    group.current.children.forEach((child, index) => {
      const rock = rocks[index]
      child.position.y = rock.y + Math.sin(clock.elapsedTime * rock.speed + rock.phase) * 0.16
      child.position.x = rock.x + Math.sin(clock.elapsedTime * rock.speed * 0.4 + rock.phase) * 0.06
      child.rotation.y += rock.spin * 0.006
      child.rotation.x += rock.spin * 0.002
    })
  })

  return (
    <group ref={group}>
      {rocks.map((rock, index) => (
        <group key={index} position={[rock.x, rock.y, rock.z]} scale={rock.scale} rotation={[index, index * 2, index * 0.4]}>
          <mesh geometry={rockGeometry} material={rockMaterial} castShadow={false} receiveShadow={false} />
          {season.snow > 0 && (
            <mesh position={[0, 0.28, 0]} scale={[0.7, 0.18, 0.7]}>
              <sphereGeometry args={[1, 6, 4]} />
              <meshStandardMaterial color="#e6f0f1" roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

export function Island({ season, palette, nightFactor, mobile, castsShadow = true }) {
  return (
    <group>
      <IslandFoundation season={season} />
      <StonePath />
      <PathLanterns nightFactor={nightFactor} compact={mobile} />
      <GrassField season={season} mobile={mobile} />
      <Flowers season={season} />
      <RockGarden season={season} />
      <Shrubs season={season} />
      <Tree season={season} />
      <Cabin
        season={season}
        nightFactor={nightFactor}
        palette={palette}
        compact={mobile}
        castsShadow={castsShadow}
      />
      <Character nightFactor={nightFactor} compact={mobile} castsShadow={castsShadow} />
      <HangingRoots />
      <FloatingRocks season={season} />
    </group>
  )
}
