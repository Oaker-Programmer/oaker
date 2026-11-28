import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { groundHeight } from './terrain'
import {
  getDarkWoodTexture,
  getGlowTexture,
  getLanternCharacterTexture,
  getRockTexture,
  getRoofTexture,
  getSignTexture,
  getSmokeTexture,
  getWoodTexture,
} from './textures'

function useClonedTexture(factory, settings = {}) {
  const texture = useMemo(() => {
    const source = factory()
    if (!source) return null
    const clone = source.clone()
    clone.wrapS = THREE.RepeatWrapping
    clone.wrapT = THREE.RepeatWrapping
    clone.repeat.set(settings.repeatX ?? 1, settings.repeatY ?? 1)
    clone.needsUpdate = true
    return clone
  }, [factory, settings.repeatX, settings.repeatY])

  useEffect(() => () => texture?.dispose(), [texture])
  return texture
}

function Smoke({ position, nightFactor }) {
  const group = useRef()
  const puffs = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => ({
        offset: index * 0.32,
        x: (index % 2 === 0 ? 1 : -1) * index * 0.035,
        scale: 0.3 + index * 0.1,
      })),
    [],
  )
  const texture = useMemo(() => getSmokeTexture(), [])

  useFrame(({ clock }) => {
    if (!group.current) return
    const time = clock.elapsedTime
    group.current.children.forEach((sprite, index) => {
      const puff = puffs[index]
      const cycle = ((time * 0.11 + puff.offset) % 1.8) / 1.8
      sprite.position.y = cycle * 2.15
      sprite.position.x = puff.x + Math.sin(time * 0.35 + index) * 0.1 + cycle * 0.18
      sprite.scale.setScalar(puff.scale * (0.65 + cycle * 1.5))
      sprite.material.opacity = Math.sin(Math.min(1, cycle * 1.7) * Math.PI) * (0.22 + nightFactor * 0.05)
    })
  })

  return (
    <group ref={group} position={position}>
      {puffs.map((puff, index) => (
        <sprite key={index} scale={puff.scale}>
          <spriteMaterial
            map={texture}
            color="#cac5bc"
            transparent
            opacity={0.14}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  )
}

function Lantern({ nightFactor, position, compact = false }) {
  const characterTexture = useMemo(() => getLanternCharacterTexture(), [])
  const glowTexture = useMemo(() => getGlowTexture(), [])
  const glow = useRef()
  const light = useRef()

  useFrame(({ clock }, delta) => {
    if (glow.current) {
      glow.current.opacity = THREE.MathUtils.lerp(
        glow.current.opacity,
        0.12 + nightFactor * 0.5 + Math.sin(clock.elapsedTime * 3.4) * 0.015,
        Math.min(1, delta * 3),
      )
    }
    if (light.current) {
      light.current.intensity = THREE.MathUtils.lerp(
        light.current.intensity,
        nightFactor * 2.4 + 0.1,
        Math.min(1, delta * 3),
      )
    }
  })

  return (
    <group position={position} rotation={[0, -0.24, 0]}>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.24, 6]} />
        <meshStandardMaterial color="#20140d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.07, 0.082, 0.03, 8]} />
        <meshStandardMaterial color="#3c2815" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.26, 12, 1, false]} />
        <meshStandardMaterial
          color="#b33722"
          emissive="#ff5b2d"
          emissiveIntensity={0.55 + nightFactor * 1.6}
          emissiveMap={characterTexture}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 8]} />
        <meshStandardMaterial color="#3d2b19" roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.17, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 5]} />
        <meshStandardMaterial color="#d49b54" roughness={0.9} />
      </mesh>
      <sprite position={[0, 0, 0]} scale={[1.1, 1.1, 1]}>
        <spriteMaterial
          ref={glow}
          map={glowTexture}
          color="#ff7e3f"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight
        ref={light}
        position={[0, -0.05, 0.2]}
        color="#ff8b4e"
        distance={3.2}
        decay={2}
        intensity={0.6}
        visible={!compact}
      />
    </group>
  )
}

function StringLights({ nightFactor }) {
  const bulbs = useMemo(() => Array.from({ length: 8 }, (_, index) => {
    const t = index / 7
    return {
      x: -0.88 + t * 1.76,
      y: 1.17 - Math.sin(t * Math.PI) * 0.1,
      width: 0.022 + (index % 2) * 0.003,
    }
  }), [])
  const glow = useRef()
  const bulbsGroup = useRef()

  const wire = useMemo(() => {
    const points = bulbs.map((bulb) => new THREE.Vector3(bulb.x, bulb.y + 0.045, 1.16))
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.BufferGeometry().setFromPoints(curve.getPoints(32))
  }, [bulbs])

  useFrame(({ clock }, delta) => {
    if (glow.current) {
      glow.current.intensity = THREE.MathUtils.lerp(
        glow.current.intensity,
        0.35 + nightFactor * 1.35 + Math.sin(clock.elapsedTime * 2.2) * 0.025,
        Math.min(1, delta * 2.5),
      )
    }
    if (bulbsGroup.current) {
      bulbsGroup.current.children.forEach((bulb, index) => {
        const pulse = 0.92 + Math.sin(clock.elapsedTime * 1.7 + index * 1.3) * 0.035
        bulb.scale.setScalar(pulse)
      })
    }
  })

  return (
    <group>
      <line geometry={wire}>
        <lineBasicMaterial color="#201610" transparent opacity={0.8} />
      </line>
      <group ref={bulbsGroup}>
        {bulbs.map((bulb, index) => (
          <mesh key={index} position={[bulb.x, bulb.y, 1.16]} scale={bulb.width / 0.022}>
            <sphereGeometry args={[0.021, 8, 6]} />
            <meshBasicMaterial color="#ffd69b" toneMapped={false} />
          </mesh>
        ))}
      </group>
      <pointLight ref={glow} position={[0, 1.03, 1.28]} color="#ffd096" distance={2.7} decay={2} intensity={0.4} />
    </group>
  )
}

function Firewood() {
  const pieces = useMemo(() => {
    const result = []
    for (let row = 0; row < 3; row += 1) {
      const count = 4 - row
      for (let index = 0; index < count; index += 1) {
        result.push({
          x: index * 0.16 + row * 0.08 - 0.23,
          y: 0.075 + row * 0.105,
          z: (index % 2 === 0 ? 1 : -1) * 0.01,
        })
      }
    }
    return result
  }, [])
  return (
    <group position={[-1.34, 0.02, 0.45]} rotation={[0, 0.38, 0]}>
      {pieces.map((piece, index) => (
        <mesh key={index} castShadow position={[piece.x, piece.y, piece.z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.07, 0.42, 7]} />
          <meshStandardMaterial color={index % 3 === 0 ? '#5d432d' : '#4c3422'} roughness={0.98} />
        </mesh>
      ))}
    </group>
  )
}

function WoodenBench() {
  return (
    <group position={[-1.47, 0, 1.12]} rotation={[0, 0.36, 0]}>
      <mesh castShadow position={[0, 0.28, 0]}>
        <boxGeometry args={[0.9, 0.07, 0.28]} />
        <meshStandardMaterial color="#4c3320" roughness={0.88} />
      </mesh>
      <mesh castShadow position={[0, 0.35, -0.13]}>
        <boxGeometry args={[0.92, 0.28, 0.06]} />
        <meshStandardMaterial color="#3c2818" roughness={0.88} />
      </mesh>
      <mesh castShadow position={[-0.36, 0.14, 0]}>
        <boxGeometry args={[0.08, 0.3, 0.25]} />
        <meshStandardMaterial color="#342317" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.36, 0.14, 0]}>
        <boxGeometry args={[0.08, 0.3, 0.25]} />
        <meshStandardMaterial color="#342317" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Cabin({ season, nightFactor, palette, compact = false, castsShadow = true }) {
  const group = useRef()
  const woodTexture = useClonedTexture(getWoodTexture, { repeatX: 2.2, repeatY: 1.2 })
  const darkWoodTexture = useClonedTexture(getDarkWoodTexture, { repeatX: 1.5, repeatY: 2.3 })
  const roofTexture = useClonedTexture(getRoofTexture, { repeatX: 2, repeatY: 1.4 })
  const rockTexture = useClonedTexture(getRockTexture, { repeatX: 1.2, repeatY: 1.2 })
  const signTexture = useMemo(() => getSignTexture(), [])
  const frost = season?.snow > 0

  const wallTop = 1.24
  const ridgeHeight = 1.9
  const halfDepth = 1.02
  const roofAngle = Math.atan2(ridgeHeight - 1.06, halfDepth)
  const roofCenterY = (ridgeHeight + 1.06) / 2
  const position = useMemo(() => [-1.72, groundHeight(-1.72, -0.52) - 0.02, -0.48], [])

  useFrame(({ clock }) => {
    if (!group.current) return
    group.current.rotation.y = 0.2 + Math.sin(clock.elapsedTime * 0.18) * 0.003
  })

  const gableShape = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-halfDepth, 0)
    shape.lineTo(halfDepth, 0)
    shape.lineTo(0, ridgeHeight - wallTop)
    shape.closePath()
    return shape
  }, [halfDepth, ridgeHeight, wallTop])

  return (
    <group ref={group} position={position} rotation={[0, 0.2, 0]}>
      {/* Stone foundation */}
      <mesh castShadow receiveShadow position={[0, 0.07, 0]}>
        <boxGeometry args={[2.4, 0.17, 1.72]} />
        <meshStandardMaterial map={rockTexture} color="#877c69" roughness={1} />
      </mesh>

      {/* Timber walls */}
      <mesh castShadow receiveShadow position={[0, 0.18 + 0.615, 0]}>
        <boxGeometry args={[2.22, 1.23, 1.56]} />
        <meshStandardMaterial map={woodTexture} color="#b89b7d" roughness={0.86} />
      </mesh>

      {/* Corner posts and horizontal trim */}
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}-${z}`} castShadow position={[x * 1.085, 0.79, z * 0.755]}>
            <boxGeometry args={[0.1, 1.3, 0.1]} />
            <meshStandardMaterial map={darkWoodTexture} color="#4c3825" roughness={0.9} />
          </mesh>
        )),
      )}
      <mesh position={[0, 1.22, 0.777]}>
        <boxGeometry args={[2.26, 0.075, 0.055]} />
        <meshStandardMaterial map={darkWoodTexture} color="#4a3624" roughness={0.83} />
      </mesh>
      <mesh position={[0, 0.2, 0.777]}>
        <boxGeometry args={[2.26, 0.07, 0.055]} />
        <meshStandardMaterial map={darkWoodTexture} color="#39291b" roughness={0.9} />
      </mesh>

      {/* Gable ends */}
      {[-1, 1].map((side) => (
        <mesh key={side} castShadow position={[side * 1.105, wallTop, 0]} rotation={[0, Math.PI / 2, 0]}>
          <shapeGeometry args={[gableShape]} />
          <meshStandardMaterial map={darkWoodTexture} color="#6c5138" roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Roof slopes */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            castShadow
            receiveShadow
            position={[0, roofCenterY, side * (halfDepth / 2)]}
            rotation={[side * roofAngle, 0, 0]}
          >
            <boxGeometry args={[2.58, 0.09, 1.17]} />
            <meshStandardMaterial
              map={roofTexture}
              color="#a48c74"
              emissive="#2b2119"
              emissiveIntensity={0.22}
              roughness={0.9}
            />
          </mesh>
          {frost && (
            <mesh
              position={[
                0,
                roofCenterY + Math.cos(roofAngle) * 0.075,
                side * (halfDepth / 2) + side * Math.sin(roofAngle) * 0.075,
              ]}
              rotation={[side * roofAngle, 0, 0]}
            >
              <boxGeometry args={[2.52, 0.036, 1.09]} />
              <meshStandardMaterial color="#eef5f5" roughness={0.72} />
            </mesh>
          )}
        </group>
      ))}
      <mesh position={[0, ridgeHeight + 0.02, 0]} castShadow>
        <boxGeometry args={[2.66, 0.09, 0.13]} />
        <meshStandardMaterial color="#30261d" roughness={0.9} />
      </mesh>

      {/* Door */}
      <group position={[0.44, 0, 0.79]}>
        <mesh castShadow position={[0, 0.55, 0.02]}>
          <boxGeometry args={[0.56, 0.88, 0.06]} />
          <meshStandardMaterial map={darkWoodTexture} color="#3b2a1b" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.55, 0.058]}>
          <boxGeometry args={[0.46, 0.77, 0.012]} />
          <meshStandardMaterial color="#513923" roughness={0.8} />
        </mesh>
        {[-0.17, 0, 0.17].map((x) => (
          <mesh key={x} position={[x, 0.55, 0.065]}>
            <boxGeometry args={[0.012, 0.73, 0.008]} />
            <meshStandardMaterial color="#2b1c12" roughness={1} />
          </mesh>
        ))}
        <mesh position={[0.17, 0.54, 0.085]}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshStandardMaterial color="#d8b36d" roughness={0.38} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.11, 0.03]}>
          <boxGeometry args={[0.7, 0.08, 0.2]} />
          <meshStandardMaterial map={woodTexture} color="#80654a" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.13, 0.058]}>
          <planeGeometry args={[0.66, 0.33]} />
          <meshBasicMaterial map={signTexture} toneMapped={false} />
        </mesh>
      </group>

      {/* Window */}
      <group position={[-0.57, 0.8, 0.79]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.56, 0.06]} />
          <meshStandardMaterial map={darkWoodTexture} color="#4a3523" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[0.47, 0.41]} />
          <meshStandardMaterial
            color="#ffd38e"
            emissive="#ffb15e"
            emissiveIntensity={0.18 + nightFactor * 2.6}
            roughness={0.3}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0, 0.065]}>
          <boxGeometry args={[0.03, 0.43, 0.025]} />
          <meshStandardMaterial color="#2e2117" roughness={1} />
        </mesh>
        <mesh position={[0, 0, 0.065]}>
          <boxGeometry args={[0.49, 0.03, 0.025]} />
          <meshStandardMaterial color="#2e2117" roughness={1} />
        </mesh>
        {season?.flowers > 0 && (
          <group position={[0, -0.33, 0.12]}>
            <mesh castShadow>
              <boxGeometry args={[0.58, 0.14, 0.18]} />
              <meshStandardMaterial color="#4d3723" roughness={1} />
            </mesh>
            {[-0.2, -0.07, 0.09, 0.22].map((x, index) => (
              <mesh key={x} position={[x, 0.1 + (index % 2) * 0.04, 0.01]}>
                <sphereGeometry args={[0.045, 6, 5]} />
                <meshStandardMaterial
                  color={index % 2 ? season.blossom : season.foliage[index % season.foliage.length]}
                  roughness={0.7}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Side window */}
      <group position={[1.12, 0.82, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.4, 0.42, 0.05]} />
          <meshStandardMaterial map={darkWoodTexture} color="#493322" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.3, 0.3]} />
          <meshStandardMaterial
            color="#ffd38e"
            emissive="#ffb15e"
            emissiveIntensity={0.12 + nightFactor * 2.2}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Porch, steps and posts */}
      <mesh castShadow receiveShadow position={[0, 0.12, 0.98]}>
        <boxGeometry args={[2.24, 0.12, 0.56]} />
        <meshStandardMaterial map={woodTexture} color="#866b4f" roughness={0.93} />
      </mesh>
      <mesh position={[0.3, 0.055, 1.32]}>
        <boxGeometry args={[0.72, 0.1, 0.22]} />
        <meshStandardMaterial color="#5c4631" roughness={0.95} />
      </mesh>
      {[-0.88, 0.88].map((x) => (
        <mesh key={x} castShadow position={[x, 0.72, 1.2]}>
          <boxGeometry args={[0.08, 1.15, 0.08]} />
          <meshStandardMaterial map={darkWoodTexture} color="#4a3421" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, 1.24, 1.2]}>
        <boxGeometry args={[1.92, 0.08, 0.1]} />
        <meshStandardMaterial color="#3f2c1c" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.86, 0.26, 1.02]}>
        <boxGeometry args={[0.23, 0.2, 0.12]} />
        <meshStandardMaterial color="#49351f" roughness={0.9} />
      </mesh>
      {season?.flowers > 0 && (
        <group position={[0.86, 0.39, 1.03]}>
          {[0, 0.7, 1.3, 2.1].map((angle, index) => (
            <mesh key={angle} position={[Math.cos(angle) * 0.08, 0, Math.sin(angle) * 0.05]}>
              <sphereGeometry args={[0.056, 7, 5]} />
              <meshStandardMaterial color={season.blossom} roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {/* Chimney and warm interior light */}
      <mesh castShadow position={[-0.73, 1.72, -0.3]}>
        <boxGeometry args={[0.28, 0.9, 0.3]} />
        <meshStandardMaterial map={rockTexture} color="#7a6b58" roughness={1} />
      </mesh>
      <mesh position={[-0.73, 2.18, -0.3]}>
        <boxGeometry args={[0.36, 0.07, 0.38]} />
        <meshStandardMaterial color="#3f3427" roughness={0.9} />
      </mesh>
      <Smoke position={[-0.73, 2.24, -0.3]} nightFactor={nightFactor} />
      <pointLight
        position={[-0.55, 0.9, 1.2]}
        color="#ffb66b"
        intensity={0.5 + nightFactor * 3.2}
        distance={4.5}
        decay={2}
        visible={!compact}
      />

      <Lantern position={[0.94, 0.84, 1.03]} nightFactor={nightFactor} compact={compact} />
      <StringLights nightFactor={nightFactor} />
      <Firewood />
      <WoodenBench />
      <mesh position={[0.36, 0.186, 1.16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.62, 0.28]} />
        <meshStandardMaterial color="#5a4b35" roughness={1} />
      </mesh>
      {frost && (
        <>
          <mesh position={[-1.05, 1.88, 0.6]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.6, 0.05, 0.5]} />
            <meshStandardMaterial color="#edf4f5" roughness={0.7} />
          </mesh>
          <mesh position={[0.78, 0.94, 1.2]}>
            <sphereGeometry args={[0.13, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f4f8f9" roughness={0.65} />
          </mesh>
        </>
      )}
    </group>
  )
}
