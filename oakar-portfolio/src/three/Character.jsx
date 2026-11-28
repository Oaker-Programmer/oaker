import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { groundHeight } from './terrain'
import { robotSignal } from './robotSignal'
import { getLaptopScreenTexture } from './textures'

function Limb({ from, to, radius, color = '#e8e3d5', roughness = 0.65, metalness = 0.05 }) {
  const transform = useMemo(() => {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const direction = new THREE.Vector3().subVectors(end, start)
    const length = direction.length()
    const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    )
    return { midpoint, quaternion, length }
  }, [from, to])

  return (
    <mesh castShadow position={transform.midpoint} quaternion={transform.quaternion}>
      <capsuleGeometry args={[radius, Math.max(0.02, transform.length - radius * 2), 4, 8]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  )
}

function makeHologramTexture(label, sublabel, accent = '#d8ff3e') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const context = canvas.getContext('2d')
  if (!context) return null
  context.clearRect(0, 0, 512, 320)
  context.fillStyle = 'rgba(5, 20, 15, .58)'
  context.beginPath()
  context.roundRect(18, 18, 476, 284, 22)
  context.fill()
  context.strokeStyle = 'rgba(216,255,62,.62)'
  context.lineWidth = 2
  context.stroke()
  context.fillStyle = accent
  context.font = '600 120px "Microsoft YaHei", "Noto Serif SC", serif'
  context.fillText(label, 42, 154)
  context.fillStyle = 'rgba(231,255,220,.82)'
  context.font = '20px Sora, Arial, sans-serif'
  context.fillText(sublabel, 44, 198)
  context.fillStyle = 'rgba(216,255,62,.55)'
  context.fillRect(44, 220, 270, 2)
  context.fillStyle = 'rgba(222,255,220,.45)'
  context.font = '15px "Courier New", monospace'
  const lines = ['meaning  found', 'tone      kept', 'world     bridged']
  lines.forEach((line, index) => context.fillText(line, 44, 252 + index * 20))
  context.fillStyle = 'rgba(216,255,62,.6)'
  for (let index = 0; index < 4; index += 1) {
    context.fillRect(452, 54 + index * 10, 18 - index * 3, 3)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function Holograms({ nightFactor }) {
  const group = useRef()
  const textures = useMemo(
    () => [makeHologramTexture('译', 'MEANING, CARRIED', '#d8ff3e'), makeHologramTexture('语', 'A WORLD, OPENED', '#b5e2ff')],
    [],
  )

  useEffect(
    () => () => {
      textures.forEach((texture) => texture?.dispose())
    },
    [textures],
  )

  useFrame(({ clock }) => {
    if (!group.current) return
    const time = clock.elapsedTime
    group.current.children.forEach((child, index) => {
      child.position.y += Math.sin(time * 0.8 + index * 2.2) * 0.00035
      child.rotation.z = Math.sin(time * 0.32 + index) * 0.035
      child.material.opacity = THREE.MathUtils.lerp(
        child.material.opacity,
        (0.34 + nightFactor * 0.22) * (index === 0 ? 0.9 : 0.6),
        0.025,
      )
    })
  })

  return (
    <group ref={group}>
      {textures.map((texture, index) =>
        texture ? (
          <sprite
            key={index}
            position={[index === 0 ? 0.5 : -0.46, index === 0 ? 0.94 : 0.54, index === 0 ? 0.32 : 0.22]}
            scale={[0.65, 0.4, 1]}
          >
            <spriteMaterial
              map={texture}
              transparent
              opacity={0}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        ) : null,
      )}
    </group>
  )
}

function Teacup({ position }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.085, 0.06, 0.13, 12, 1, true]} />
        <meshStandardMaterial color="#e4dfd0" roughness={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.075, 16]} />
        <meshStandardMaterial color="#495d37" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.032, 0]}>
        <cylinderGeometry args={[0.053, 0.052, 0.01, 12]} />
        <meshStandardMaterial color="#d2cbb9" roughness={0.5} />
      </mesh>
    </group>
  )
}

function LittleCat({ position }) {
  const tail = useRef()
  useFrame(({ clock }) => {
    if (tail.current) tail.current.rotation.z = 0.5 + Math.sin(clock.elapsedTime * 0.7) * 0.18
  })
  return (
    <group position={position} rotation={[0, -0.65, 0]}>
      <mesh castShadow scale={[1, 0.64, 1]} position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.18, 12, 8]} />
        <meshStandardMaterial color="#bd7b45" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.13, 0.19, 0.02]}>
        <sphereGeometry args={[0.11, 12, 8]} />
        <meshStandardMaterial color="#c9874e" roughness={0.9} />
      </mesh>
      <mesh position={[0.08, 0.25, 0.015]} rotation={[0, 0, -0.4]}>
        <coneGeometry args={[0.045, 0.09, 5]} />
        <meshStandardMaterial color="#a86838" roughness={0.9} />
      </mesh>
      <mesh position={[0.185, 0.25, 0.015]} rotation={[0, 0, 0.4]}>
        <coneGeometry args={[0.045, 0.09, 5]} />
        <meshStandardMaterial color="#a86838" roughness={0.9} />
      </mesh>
      <mesh position={[0.24, 0.19, 0.065]}>
        <sphereGeometry args={[0.022, 6, 4]} />
        <meshStandardMaterial color="#26221c" roughness={0.7} />
      </mesh>
      <mesh ref={tail} position={[-0.17, 0.11, 0.02]} rotation={[0, 0, 0.5]}>
        <capsuleGeometry args={[0.032, 0.24, 4, 6]} />
        <meshStandardMaterial color="#a86838" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Character({ nightFactor, compact = false, castsShadow = true }) {
  const root = useRef()
  const head = useRef()
  const body = useRef()
  const leftEye = useRef()
  const rightEye = useRef()
  const hologramGroup = useRef()
  const baseY = useMemo(() => groundHeight(1.25, 0.62), [])
  const laptopTexture = useMemo(() => getLaptopScreenTexture(), [])

  // One shared material for both eyes, so the blink and the "speaking" glow
  // are a single colour write per frame.
  const eyeMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#d8ff3e', toneMapped: false }),
    [],
  )
  const eyeCalm = useMemo(() => new THREE.Color('#d8ff3e'), [])
  const eyeBright = useMemo(() => new THREE.Color('#f4ffc4'), [])

  const blink = useRef({ next: 2.2, until: 0 })
  const glance = useRef({ next: 4.5, target: -0.06, current: -0.06 })
  const talking = useRef(0)

  useEffect(() => () => eyeMaterial.dispose(), [eyeMaterial])

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime
    if (root.current) {
      root.current.position.y = baseY + Math.sin(time * 0.8) * 0.006
    }

    // Blink now and then, a little faster when the robot is mid-thought.
    const blinkState = blink.current
    if (time > blinkState.next) {
      blinkState.until = time + 0.13
      blinkState.next = time + 2.2 + Math.random() * 3.8
    }
    const blinking = time < blinkState.until
    const targetEyeScale = blinking ? 0.12 : 1
    const eyeLerp = Math.min(1, delta * (blinking ? 30 : 8))
    if (leftEye.current) {
      leftEye.current.scale.y = THREE.MathUtils.lerp(leftEye.current.scale.y, targetEyeScale, eyeLerp)
    }
    if (rightEye.current) {
      rightEye.current.scale.y = THREE.MathUtils.lerp(rightEye.current.scale.y, targetEyeScale, eyeLerp)
    }

    // Look around the island between thoughts.
    const glanceState = glance.current
    if (time > glanceState.next) {
      glanceState.target = (Math.random() - 0.5) * 0.48 - 0.06
      glanceState.next = time + 4 + Math.random() * 7
    }
    glanceState.current = THREE.MathUtils.lerp(glanceState.current, glanceState.target, Math.min(1, delta * 1.1))

    // When the bubble is speaking, glance up and let the eyes warm up.
    talking.current = THREE.MathUtils.lerp(
      talking.current,
      robotSignal.talking ? 1 : 0,
      Math.min(1, delta * 1.5),
    )

    if (head.current) {
      head.current.rotation.y = glanceState.current + Math.sin(time * 0.36) * 0.045
      head.current.rotation.x = 0.06 + Math.sin(time * 0.55) * 0.014 - talking.current * 0.07
      head.current.position.y = 0.91 + talking.current * 0.012
    }
    if (body.current) {
      body.current.rotation.z = Math.sin(time * 0.52) * 0.008 + talking.current * 0.01
      body.current.position.y = 0.5 + Math.sin(time * 0.62) * 0.004
    }

    eyeMaterial.color.copy(eyeCalm).lerp(eyeBright, talking.current)
  })

  return (
    <group ref={root} position={[1.25, baseY, 0.62]} rotation={[0, -0.18, 0]} scale={1.02}>
      <mesh receiveShadow position={[0, 0.05, 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.8, 0.7, 1]}>
        <circleGeometry args={[0.46, 24]} />
        <meshStandardMaterial color="#3f4f37" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#7f7060" roughness={1} />
      </mesh>

      {/* Crossed legs */}
      <Limb from={[-0.2, 0.3, 0.02]} to={[-0.06, 0.18, 0.39]} radius={0.083} color="#2c2c2b" roughness={0.9} />
      <Limb from={[0.19, 0.3, 0.02]} to={[0.08, 0.18, 0.38]} radius={0.083} color="#2c2c2b" roughness={0.9} />
      <mesh castShadow position={[-0.14, 0.14, 0.4]} rotation={[0.18, 0.2, -0.08]} scale={[0.9, 0.52, 1.3]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color="#202321" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0.16, 0.14, 0.41]} rotation={[0.18, -0.2, 0.08]} scale={[0.9, 0.52, 1.3]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color="#202321" roughness={0.55} />
      </mesh>

      {/* Backpack */}
      <mesh castShadow position={[0, 0.54, -0.17]} rotation={[0.08, 0, 0]}>
        <capsuleGeometry args={[0.19, 0.22, 5, 12]} />
        <meshStandardMaterial color="#6b4b31" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.55, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 14]} />
        <meshStandardMaterial color="#4a3221" roughness={0.9} />
      </mesh>
      <mesh position={[-0.13, 0.65, 0.14]} rotation={[0.18, 0, 0.16]}>
        <boxGeometry args={[0.045, 0.34, 0.03]} />
        <meshStandardMaterial color="#2e2b26" roughness={0.8} />
      </mesh>
      <mesh position={[0.13, 0.65, 0.14]} rotation={[0.18, 0, -0.16]}>
        <boxGeometry args={[0.045, 0.34, 0.03]} />
        <meshStandardMaterial color="#2e2b26" roughness={0.8} />
      </mesh>

      {/* Torso */}
      <group ref={body} position={[0, 0.5, 0]} rotation={[0.12, 0, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.205, 0.24, 6, 14]} />
          <meshStandardMaterial color="#e4dfd2" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.08, 0.185]}>
          <circleGeometry args={[0.075, 16]} />
          <meshStandardMaterial color="#d8ff3e" emissive="#9dbf20" emissiveIntensity={0.2} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.14, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.012, 5, 20, Math.PI]} />
          <meshStandardMaterial color="#b4ac9c" roughness={0.7} />
        </mesh>
        {/* Scarf */}
        <mesh position={[0, 0.19, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.145, 0.032, 6, 22]} />
          <meshStandardMaterial color="#d8ff3e" roughness={0.72} />
        </mesh>
        <mesh position={[0.11, 0.05, 0.15]} rotation={[0.2, 0, -0.35]}>
          <boxGeometry args={[0.08, 0.22, 0.025]} />
          <meshStandardMaterial color="#c2d65b" roughness={0.8} />
        </mesh>
      </group>

      {/* Head */}
      <group ref={head} position={[0, 0.91, 0.02]}>
        <mesh castShadow scale={[1, 0.98, 0.94]}>
          <sphereGeometry args={[0.245, 22, 18]} />
          <meshStandardMaterial color="#e7e2d4" roughness={0.64} />
        </mesh>
        <mesh position={[0, -0.005, 0.16]} scale={[0.82, 0.62, 0.38]}>
          <sphereGeometry args={[0.22, 22, 16]} />
          <meshStandardMaterial color="#171b1a" roughness={0.22} metalness={0.24} />
        </mesh>
        <mesh ref={leftEye} position={[-0.077, 0.005, 0.302]} material={eyeMaterial}>
          <sphereGeometry args={[0.027, 10, 10]} />
        </mesh>
        <mesh ref={rightEye} position={[0.077, 0.005, 0.302]} material={eyeMaterial}>
          <sphereGeometry args={[0.027, 10, 10]} />
        </mesh>
        <mesh position={[0, -0.058, 0.3]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.035, 0.006, 5, 12, Math.PI]} />
          <meshBasicMaterial color="#5b7b2d" toneMapped={false} />
        </mesh>
        <mesh position={[-0.18, 0.17, -0.04]} rotation={[0.2, 0, -0.32]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#252525" roughness={0.9} />
        </mesh>
        <mesh position={[0.18, 0.17, -0.04]} rotation={[0.2, 0, 0.32]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#252525" roughness={0.9} />
        </mesh>
        <mesh position={[-0.18, 0.17, -0.04]} rotation={[0.2, 0, -0.32]} scale={[0.5, 0.5, 0.5]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#d8cdbb" roughness={0.9} />
        </mesh>
        <mesh position={[0.18, 0.17, -0.04]} rotation={[0.2, 0, 0.32]} scale={[0.5, 0.5, 0.5]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#d8cdbb" roughness={0.9} />
        </mesh>
      </group>

      {/* Arms reaching to the laptop */}
      <Limb from={[-0.18, 0.64, 0.02]} to={[-0.31, 0.45, 0.22]} radius={0.065} color="#dcd6c8" />
      <Limb from={[0.18, 0.64, 0.02]} to={[0.29, 0.45, 0.22]} radius={0.065} color="#dcd6c8" />
      <Limb from={[-0.31, 0.45, 0.22]} to={[-0.16, 0.4, 0.38]} radius={0.05} color="#c7c0b2" />
      <Limb from={[0.29, 0.45, 0.22]} to={[0.16, 0.4, 0.38]} radius={0.05} color="#c7c0b2" />
      <mesh castShadow position={[-0.16, 0.39, 0.4]} scale={[1, 0.7, 1.2]}>
        <sphereGeometry args={[0.058, 10, 8]} />
        <meshStandardMaterial color="#e7dfd0" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.16, 0.39, 0.4]} scale={[1, 0.7, 1.2]}>
        <sphereGeometry args={[0.058, 10, 8]} />
        <meshStandardMaterial color="#e7dfd0" roughness={0.7} />
      </mesh>

      {/* Laptop */}
      <group position={[0, 0.37, 0.34]} rotation={[0, 0.18, 0]}>
        <mesh castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.54, 0.035, 0.38]} />
          <meshStandardMaterial color="#8d918d" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.016, -0.08]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.46, 0.23]} />
          <meshStandardMaterial color="#4b4e4a" roughness={0.5} metalness={0.4} />
        </mesh>
        <group position={[0, 0, -0.18]} rotation={[-1.22, 0, 0]}>
          <mesh castShadow position={[0, 0.205, 0]}>
            <boxGeometry args={[0.54, 0.39, 0.025]} />
            <meshStandardMaterial color="#747b76" metalness={0.68} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.205, -0.016]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.48, 0.33]} />
            <meshStandardMaterial
              map={laptopTexture}
              emissive="#b4ef48"
              emissiveMap={laptopTexture}
              emissiveIntensity={0.5 + nightFactor * 0.8}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.205, 0.016]}>
            <circleGeometry args={[0.038, 20]} />
            <meshBasicMaterial color="#c4f34d" transparent opacity={0.8} toneMapped={false} />
          </mesh>
        </group>
        <pointLight
          position={[0, 0.21, 0.15]}
          color="#d6ffbd"
          intensity={0.32 + nightFactor * 0.42}
          distance={1.35}
          decay={2}
          visible={!compact}
        />
      </group>

      <Teacup position={[0.6, -0.03, 0.17]} />
      <LittleCat position={[0.88, -0.03, -0.28]} />
      <group ref={hologramGroup}>
        <Holograms nightFactor={nightFactor} />
      </group>
    </group>
  )
}
