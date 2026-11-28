import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getParticleTexture, mulberry32 } from './textures'

const WEATHER = {
  petals: {
    texture: 'petal',
    count: 130,
    size: 0.12,
    fall: 0.45,
    drift: 0.55,
    opacity: 0.85,
    opacityNight: 0.66,
    additive: false,
  },
  leaves: {
    texture: 'leaf',
    count: 74,
    size: 0.15,
    fall: 0.36,
    drift: 0.48,
    opacity: 0.92,
    opacityNight: 0.66,
    additive: false,
  },
  snow: {
    texture: 'snow',
    count: 560,
    size: 0.075,
    fall: 0.58,
    drift: 0.26,
    opacity: 0.9,
    opacityNight: 0.72,
    additive: false,
  },
  fireflies: {
    texture: 'snow',
    count: 42,
    size: 0.08,
    fall: 0,
    drift: 0.5,
    opacity: 0.7,
    opacityNight: 1,
    additive: true,
  },
}

export function Weather({ season, mobile, nightFactor, reducedMotion, bounds = 1 }) {
  const weather = WEATHER[season.particle] ?? WEATHER.petals
  const count = Math.round(weather.count * (mobile ? 0.5 : 1) * bounds)
  const points = useRef()
  const materialRef = useRef()
  const texture = useMemo(() => getParticleTexture(weather.texture), [weather.texture])

  const particles = useMemo(() => {
    const random = mulberry32(800 + season.name.length * 13)
    const isFirefly = season.particle === 'fireflies'
    return Array.from({ length: count }, () => {
      const baseX = (random() - 0.5) * (isFirefly ? 7.2 : 12)
      const baseZ = (random() - 0.5) * (isFirefly ? 6.5 : 9) - 0.5
      return {
        x: baseX,
        y: isFirefly ? 0.45 + random() * 2.1 : 0.5 + random() * 7.5,
        z: baseZ,
        baseX,
        baseZ,
        phase: random() * Math.PI * 2,
        speed: 0.5 + random() * 1.1,
        sway: 0.25 + random() * 0.55,
        size: 0.65 + random() * 0.75,
        tone: random(),
      }
    })
  }, [count, season.name.length, season.particle])

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const color = new THREE.Color()
    const palette = season.particleColors
    for (let index = 0; index < count; index += 1) {
      const particle = particles[index]
      positions[index * 3] = particle.x
      positions[index * 3 + 1] = particle.y
      positions[index * 3 + 2] = particle.z
      color.set(palette[index % palette.length])
      color.offsetHSL(0, 0, (particle.tone - 0.5) * 0.08)
      colors[index * 3] = color.r
      colors[index * 3 + 1] = color.g
      colors[index * 3 + 2] = color.b
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [count, particles, season.particleColors])

  useEffect(
    () => () => {
      geometry.dispose()
      if (materialRef.current) materialRef.current.dispose()
    },
    [geometry],
  )

  useFrame(({ clock }, delta) => {
    if (!points.current || reducedMotion) {
      if (materialRef.current) {
        materialRef.current.opacity = THREE.MathUtils.lerp(
          materialRef.current.opacity,
          nightFactor > 0.4 ? weather.opacityNight : weather.opacity,
          Math.min(1, delta * 2),
        )
      }
      return
    }
    const time = clock.elapsedTime
    const speedScale = Math.min(2, delta * 60)
    const positions = geometry.attributes.position.array
    const isFirefly = season.particle === 'fireflies'
    const fall = weather.fall * speedScale
    const drift = weather.drift * speedScale
    for (let index = 0; index < count; index += 1) {
      const particle = particles[index]
      if (isFirefly) {
        particle.x = particle.baseX + Math.sin(time * particle.sway * 0.6 + particle.phase) * 0.7
        particle.y += Math.sin(time * particle.sway * 1.2 + particle.phase) * 0.0007
        particle.z = particle.baseZ + Math.cos(time * particle.sway * 0.4 + particle.phase) * 0.5
        if (particle.y < 0.35) particle.y = 0.35
        if (particle.y > 3) particle.y = 3
      } else {
        particle.y -= fall * particle.speed * 0.016
        particle.x += (Math.sin(time * particle.sway + particle.phase) * drift + drift * 0.22) * 0.016
        particle.z += Math.cos(time * particle.sway * 0.8 + particle.phase) * drift * 0.006
        if (particle.y < -0.45) {
          particle.y = 6.5 + (index % 5) * 0.45
          particle.x = particle.baseX
          particle.z = particle.baseZ
        }
        if (particle.x > 7.2) particle.x = -7.2
        if (particle.x < -7.2) particle.x = 7.2
      }
      positions[index * 3] = particle.x
      positions[index * 3 + 1] = particle.y
      positions[index * 3 + 2] = particle.z
    }
    geometry.attributes.position.needsUpdate = true
    if (materialRef.current) {
      materialRef.current.opacity = THREE.MathUtils.lerp(
        materialRef.current.opacity,
        nightFactor > 0.4 ? weather.opacityNight : weather.opacity,
        Math.min(1, delta * 3),
      )
    }
  })

  return (
    <points ref={points} geometry={geometry} frustumCulled={false} renderOrder={5}>
      <pointsMaterial
        ref={materialRef}
        map={texture}
        size={weather.size}
        sizeAttenuation
        vertexColors
        transparent
        opacity={weather.opacity}
        depthWrite={false}
        blending={weather.additive ? THREE.AdditiveBlending : THREE.NormalBlending}
        toneMapped={false}
        alphaTest={0.02}
      />
    </points>
  )
}
