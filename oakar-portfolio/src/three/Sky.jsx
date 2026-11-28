import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getMoonTexture, getStarTexture, getSunDiskTexture, getSunTexture, mulberry32 } from './textures'

const skyVertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const skyFragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uBottom;
  uniform vec3 uSunColor;
  uniform vec3 uSunDirection;
  uniform float uNight;
  varying vec3 vDirection;

  void main() {
    vec3 direction = normalize(vDirection);
    float horizonBlend = smoothstep(-0.2, 0.045, direction.y);
    vec3 color = mix(uBottom, uHorizon, horizonBlend);
    color = mix(color, uTop, smoothstep(0.0, 0.17, direction.y));

    float sunDot = max(dot(direction, normalize(uSunDirection)), 0.0);
    color += uSunColor * pow(sunDot, 16.0) * 0.13;
    color += uSunColor * pow(sunDot, 220.0) * 0.5;

    // A low band of atmosphere resting on the horizon.
    float horizonBand = exp(-abs(direction.y) * 18.0);
    color += uHorizon * horizonBand * 0.16;

    // Subtle blue-hour wash at night keeps the shadows from turning flat.
    color = mix(color, vec3(0.035, 0.06, 0.115), uNight * smoothstep(0.12, 0.8, direction.y) * 0.22);

    // Dither to avoid heavy visible banding in the gradients.
    float noise = fract(sin(dot(direction.xy, vec2(12.9898, 78.233))) * 43758.5453);
    color += (noise - 0.5) * 0.006;
    gl_FragColor = vec4(color, 1.0);
  }
`

function toColor(value, fallback = '#000000') {
  try {
    return new THREE.Color(value || fallback)
  } catch {
    return new THREE.Color(fallback)
  }
}

function SkyDome({ palette, hour }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(palette.skyTop) },
          uHorizon: { value: new THREE.Color(palette.skyHorizon) },
          uBottom: { value: new THREE.Color(palette.skyBottom) },
          uSunColor: { value: new THREE.Color(palette.sunColor) },
          uSunDirection: { value: new THREE.Vector3(0, 0.3, -1) },
          uNight: { value: palette.starAlpha },
        },
      }),
    // The material itself is stable; target colors are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const targets = useRef({
    top: toColor(palette.skyTop),
    horizon: toColor(palette.skyHorizon),
    bottom: toColor(palette.skyBottom),
    sun: toColor(palette.sunColor),
    night: palette.starAlpha,
  })

  useEffect(() => {
    targets.current.top.set(palette.skyTop)
    targets.current.horizon.set(palette.skyHorizon)
    targets.current.bottom.set(palette.skyBottom)
    targets.current.sun.set(palette.sunColor)
    targets.current.night = palette.starAlpha
  }, [palette])

  useFrame((_, delta) => {
    const lerp = Math.min(1, delta * 1.6)
    material.uniforms.uTop.value.lerp(targets.current.top, lerp)
    material.uniforms.uHorizon.value.lerp(targets.current.horizon, lerp)
    material.uniforms.uBottom.value.lerp(targets.current.bottom, lerp)
    material.uniforms.uSunColor.value.lerp(targets.current.sun, lerp)
    material.uniforms.uNight.value = THREE.MathUtils.lerp(
      material.uniforms.uNight.value,
      targets.current.night,
      lerp,
    )

    const sunAngle = ((hour - 6) / 12) * Math.PI
    const moonAngle = ((((hour + 6) % 24) / 12) * Math.PI)
    const useSun = Math.sin(sunAngle) > -0.04
    const angle = useSun ? sunAngle : moonAngle
    material.uniforms.uSunDirection.value.set(
      -Math.cos(angle) * 0.72,
      Math.max(Math.sin(angle), 0.04) * 0.22 + 0.055,
      -1,
    )
  })

  return (
    <mesh scale={78} renderOrder={-10}>
      <sphereGeometry args={[1, 48, 28]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

function CelestialBody({ palette, hour }) {
  const sunRef = useRef()
  const sunGlowRef = useRef()
  const moonRef = useRef()
  const moonGlowRef = useRef()
  const sunMaterial = useRef()
  const moonMaterial = useRef()
  const sunGlowMaterial = useRef()
  const moonGlowMaterial = useRef()

  const sunTexture = useMemo(() => getSunTexture(), [])
  const sunDiskTexture = useMemo(() => getSunDiskTexture(), [])
  const moonTexture = useMemo(() => getMoonTexture(), [])

  useFrame((_, delta) => {
    const lerp = Math.min(1, delta * 2)
    const sunAngle = ((hour - 6) / 12) * Math.PI
    const moonAngle = ((((hour + 6) % 24) / 12) * Math.PI)
    const sunElevation = Math.sin(sunAngle)
    const moonElevation = Math.sin(moonAngle)

    const highSun = THREE.MathUtils.clamp(Math.sin(sunAngle), 0, 1)
    const sunX = -Math.cos(sunAngle) * 19 + highSun * 12
    const sunY = 3.25 + Math.max(0, Math.sin(sunAngle)) * 4.8
    const moonX = Math.cos(moonAngle) * 9.5 + 6.5
    const moonY = 2.6 + Math.max(0, Math.sin(moonAngle)) * 2.3
    if (sunRef.current) sunRef.current.position.set(sunX, sunY, -37)
    if (sunGlowRef.current) sunGlowRef.current.position.set(sunX, sunY, -37)
    if (moonRef.current) moonRef.current.position.set(moonX, moonY, -36)
    if (moonGlowRef.current) moonGlowRef.current.position.set(moonX, moonY, -36)

    const sunOpacity = THREE.MathUtils.clamp((sunElevation + 0.06) * 5, 0, 1)
    const moonOpacity = THREE.MathUtils.clamp(palette.starAlpha * 1.15, 0, 1)
    const glowStrength = sunOpacity * (0.24 + (1 - highSun) * 0.37)
    const glowSize = 9.5 + (1 - highSun) * 6.5
    if (sunMaterial.current) sunMaterial.current.opacity = THREE.MathUtils.lerp(sunMaterial.current.opacity, sunOpacity, lerp)
    if (sunGlowMaterial.current) {
      sunGlowMaterial.current.opacity = THREE.MathUtils.lerp(sunGlowMaterial.current.opacity, glowStrength, lerp)
      if (sunGlowRef.current) {
        const current = sunGlowRef.current.scale.x
        const size = THREE.MathUtils.lerp(current, glowSize, lerp)
        sunGlowRef.current.scale.set(size, size, 1)
      }
    }
    if (moonMaterial.current) moonMaterial.current.opacity = THREE.MathUtils.lerp(moonMaterial.current.opacity, moonOpacity, lerp)
    if (moonGlowMaterial.current) moonGlowMaterial.current.opacity = THREE.MathUtils.lerp(moonGlowMaterial.current.opacity, moonOpacity * 0.32, lerp)
  })

  return (
    <>
      <sprite ref={sunGlowRef} scale={[11, 11, 1]}>
        <spriteMaterial
          ref={sunGlowMaterial}
          map={sunTexture}
          color={palette.sunGlow}
          transparent
          depthWrite={false}
          opacity={0}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <sprite ref={sunRef} scale={[4.4, 4.4, 1]}>
        <spriteMaterial
          ref={sunMaterial}
          map={sunDiskTexture}
          color="#fff5d7"
          transparent
          depthWrite={false}
          opacity={0}
          toneMapped={false}
        />
      </sprite>
      <sprite ref={moonGlowRef} scale={[8.5, 8.5, 1]}>
        <spriteMaterial
          ref={moonGlowMaterial}
          map={sunTexture}
          color={palette.moonColor}
          transparent
          depthWrite={false}
          opacity={0}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <sprite ref={moonRef} scale={[5.2, 5.2, 1]}>
        <spriteMaterial
          ref={moonMaterial}
          map={moonTexture}
          transparent
          depthWrite={false}
          opacity={0}
          toneMapped={false}
        />
      </sprite>
    </>
  )
}

function Stars({ palette, mobile }) {
  const points = useRef()
  const material = useRef()

  const geometry = useMemo(() => {
    const count = mobile ? 340 : 760
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const random = mulberry32(508)
    const tint = new THREE.Color()
    for (let index = 0; index < count; index += 1) {
      const theta = random() * Math.PI * 2
      const elevation = Math.pow(random(), 0.65) * Math.PI * 0.48 + 0.015
      const radius = 55 + random() * 10
      positions[index * 3] = Math.cos(theta) * Math.cos(elevation) * radius
      positions[index * 3 + 1] = Math.sin(elevation) * radius
      positions[index * 3 + 2] = Math.sin(theta) * Math.cos(elevation) * radius - 5
      const warmth = random()
      tint.setRGB(0.76 + warmth * 0.24, 0.82 + warmth * 0.16, 1)
      if (random() > 0.86) tint.set('#efffb8')
      colors[index * 3] = tint.r
      colors[index * 3 + 1] = tint.g
      colors[index * 3 + 2] = tint.b
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [mobile])

  const texture = useMemo(() => getStarTexture(), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      if (material.current) material.current.dispose()
    }
  }, [geometry])

  useFrame(({ clock }, delta) => {
    if (points.current) {
      points.current.rotation.y = clock.elapsedTime * 0.003
    }
    if (material.current) {
      material.current.opacity = THREE.MathUtils.lerp(material.current.opacity, palette.starAlpha, Math.min(1, delta * 1.8))
    }
  })

  return (
    <points ref={points} renderOrder={-5}>
      <primitive object={geometry} attach="geometry" />
      <pointsMaterial
        ref={material}
        map={texture}
        vertexColors
        size={mobile ? 0.19 : 0.23}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

function Flock({ palette }) {
  const group = useRef()
  const birdMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#171713',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array([
      -0.45, 0, 0, 0, 0.08, 0, 0.45, 0, 0,
      -0.38, 0.12, 0, 0, 0.15, 0, 0.38, 0.12, 0,
    ])
    const indices = [0, 1, 2, 3, 4, 5]
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
  }, [])

  useEffect(
    () => () => {
      geometry.dispose()
      birdMaterial.dispose()
    },
    [geometry, birdMaterial],
  )

  const birds = useMemo(() => {
    const random = mulberry32(77)
    return Array.from({ length: 7 }, (_, index) => ({
      x: -12 + index * 2.4 + random() * 2,
      y: 6.1 + random() * 3.2,
      z: -21 - random() * 10,
      scale: 0.13 + random() * 0.1,
      phase: random() * Math.PI * 2,
    }))
  }, [])

  useFrame(({ clock }, delta) => {
    if (!group.current) return
    group.current.position.x = Math.sin(clock.elapsedTime * 0.032) * 2.2
    const daylight = 1 - palette.starAlpha
    birdMaterial.opacity = THREE.MathUtils.lerp(birdMaterial.opacity, daylight * 0.48, Math.min(1, delta * 2))
    group.current.children.forEach((bird, index) => {
      const base = birds[index]
      bird.position.y = base.y + Math.sin(clock.elapsedTime * 0.35 + base.phase) * 0.22
      bird.rotation.z = Math.sin(clock.elapsedTime * 1.1 + base.phase) * 0.14
      bird.scale.y = base.scale * (1 + Math.sin(clock.elapsedTime * 3 + base.phase) * 0.16)
    })
  })

  return (
    <group ref={group}>
      {birds.map((bird, index) => (
        <mesh
          key={index}
          geometry={geometry}
          material={birdMaterial}
          position={[bird.x, bird.y, bird.z]}
          rotation={[0, 0, 0]}
          scale={[bird.scale, bird.scale, bird.scale]}
        />
      ))}
    </group>
  )
}

export function Sky({ palette, hour, mobile }) {
  return (
    <>
      <SkyDome palette={palette} hour={hour} />
      <Stars palette={palette} mobile={mobile} />
      <CelestialBody palette={palette} hour={hour} />
      <Flock palette={palette} />
    </>
  )
}
