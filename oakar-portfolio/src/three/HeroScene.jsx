import { memo, Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { Sky } from './Sky'
import { CloudSea, MovingClouds } from './Clouds'
import { Island } from './Island'
import { Weather } from './Weather'

function CameraRig({ mobile, portrait, reducedMotion }) {
  const { camera, pointer } = useThree()
  const base = useRef({
    position: new THREE.Vector3(0, 3.3, 13.2),
    target: new THREE.Vector3(0, 0.86, 0),
  })

  useEffect(() => {
    if (mobile) {
      base.current = { position: new THREE.Vector3(0, 3.7, 18.8), target: new THREE.Vector3(0, 1.45, 0) }
    } else if (portrait) {
      base.current = { position: new THREE.Vector3(0, 3.4, 15.4), target: new THREE.Vector3(0, 1.24, 0) }
    } else {
      base.current = { position: new THREE.Vector3(0, 3.3, 13.2), target: new THREE.Vector3(0, 0.86, 0) }
    }
  }, [mobile, portrait])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const motion = reducedMotion ? 0.16 : 1
    const pointerX = mobile ? 0 : pointer.x
    const pointerY = mobile ? 0 : pointer.y
    camera.position.x = base.current.position.x + pointerX * 0.42 * motion + Math.sin(time * 0.11) * 0.1 * motion
    camera.position.y = base.current.position.y + pointerY * 0.16 * motion + Math.sin(time * 0.17 + 1.5) * 0.055 * motion
    camera.position.z = base.current.position.z + Math.cos(time * 0.09) * 0.08 * motion
    camera.lookAt(
      base.current.target.x + pointerX * 0.12 * motion,
      base.current.target.y + pointerY * 0.06 * motion,
      base.current.target.z,
    )
  })

  return null
}

function Lights({ palette, hour, compact }) {
  const directional = useRef()
  const fill = useRef()
  const target = useRef(new THREE.Object3D())
  const directionalColor = useRef(new THREE.Color(palette.sunColor))
  const fillColor = useRef(new THREE.Color(palette.cloudHighlight))

  useEffect(() => {
    directionalColor.current.set(palette.sunColor)
    fillColor.current.set(palette.cloudHighlight)
  }, [palette.sunColor, palette.cloudHighlight])

  useFrame((_, delta) => {
    if (!directional.current) return
    const blend = Math.min(1, delta * 1.5)
    const sunAngle = ((hour - 6) / 12) * Math.PI
    const moonAngle = ((((hour + 6) % 24) / 12) * Math.PI)
    const sunUp = Math.sin(sunAngle) > 0.05
    const angle = sunUp ? sunAngle : moonAngle
    const elevation = Math.max(0.24, Math.sin(angle))
    const x = -Math.cos(angle) * 7.5
    const y = elevation * 6 + 1.7
    const z = 3.2

    directional.current.position.x = THREE.MathUtils.lerp(directional.current.position.x, x, blend)
    directional.current.position.y = THREE.MathUtils.lerp(directional.current.position.y, y, blend)
    directional.current.position.z = THREE.MathUtils.lerp(directional.current.position.z, z, blend)
    directional.current.intensity = THREE.MathUtils.lerp(
      directional.current.intensity,
      palette.directIntensity * 1.15,
      blend,
    )
    directional.current.color.lerp(directionalColor.current, blend)

    if (fill.current) {
      fill.current.intensity = THREE.MathUtils.lerp(
        fill.current.intensity,
        palette.ambientIntensity * 0.82,
        blend,
      )
      fill.current.color.lerp(fillColor.current, blend)
    }
  })

  return (
    <>
      <hemisphereLight
        color={palette.ambientColor}
        groundColor={palette.groundColor}
        intensity={palette.ambientIntensity * 1.08}
      />
      <ambientLight color={palette.ambientColor} intensity={0.18} />
      <directionalLight
        ref={directional}
        castShadow={!compact}
        position={[6, 7, 4]}
        color={palette.sunColor}
        intensity={palette.directIntensity}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-bias={-0.0008}
        shadow-normalBias={0.035}
        target={target.current}
      />
      <primitive object={target.current} />
      <directionalLight
        ref={fill}
        position={[-4, 4.5, 7]}
        color={palette.cloudHighlight}
        intensity={0.6}
      />
      <pointLight position={[0.9, 1.1, 1.8]} color="#d8ff3e" intensity={0.16} distance={3.5} visible={!compact} />
      <pointLight
        position={[0, -1.6, 4.5]}
        color={palette.cloudHighlight}
        intensity={0.46}
        distance={11}
        decay={2}
        visible={!compact}
      />
    </>
  )
}

function SceneAtmosphere({ palette, hour, mobile }) {
  const { gl } = useThree()
  const exposure = useRef(palette.exposure)

  useEffect(() => {
    exposure.current = palette.exposure
  }, [palette.exposure])

  useFrame((_, delta) => {
    gl.toneMappingExposure = THREE.MathUtils.lerp(
      gl.toneMappingExposure,
      exposure.current,
      Math.min(1, delta * 1.6),
    )
  })

  return (
    <>
      <color attach="background" args={[palette.skyHorizon]} />
      <fog attach="fog" args={[palette.fogColor, 22, 90]} />
      <Sky palette={palette} hour={hour} mobile={mobile} />
    </>
  )
}

function DriftingIsland({ season, palette, nightFactor, mobile, reducedMotion }) {
  const group = useRef()

  useFrame(({ clock }) => {
    if (!group.current) return
    const time = clock.elapsedTime
    const motion = reducedMotion ? 0.18 : 1
    group.current.position.y = Math.sin(time * 0.24) * 0.035 * motion
    group.current.rotation.z = Math.sin(time * 0.12) * 0.004 * motion
  })

  return (
    <group ref={group}>
      <Island
        season={season}
        palette={palette}
        nightFactor={nightFactor}
        mobile={mobile}
        castsShadow={!mobile}
      />
    </group>
  )
}

function SceneReady({ onReady }) {
  const frames = useRef(0)
  const fired = useRef(false)
  useFrame(() => {
    if (fired.current) return
    frames.current += 1
    if (frames.current >= 2) {
      fired.current = true
      onReady?.()
    }
  })
  return null
}

/**
 * Projects the robot's position in the 3D world onto the page and moves a
 * plain DOM node there. The bubble is real HTML (crisp text, real fonts) but
 * lives exactly where the character sits.
 */
function RobotAnchor({ anchorRef }) {
  const { camera, size } = useThree()
  const projected = useMemo(() => new THREE.Vector3(), [])
  const tick = useRef(0)
  const state = useRef({ anchored: false, x: 0, y: 0 })

  useFrame(() => {
    const element = anchorRef?.current
    if (!element) return
    tick.current = (tick.current + 1) % 2
    if (tick.current !== 0) return

    projected.set(1.25, 2.02, 0.62).project(camera)
    const width = size.width
    const height = size.height
    const x = (projected.x * 0.5 + 0.5) * width
    const y = (-projected.y * 0.5 + 0.5) * height
    const onScreen =
      projected.z < 1 && x > -100 && x < width + 100 && y > -80 && y < height + 80

    if (onScreen !== state.current.anchored) {
      state.current.anchored = onScreen
      // A CSS variable (not a class) because React owns the className here.
      element.style.setProperty('--anchor-opacity', onScreen ? '1' : '0')
    }
    if (!onScreen) return

    if (Math.abs(x - state.current.x) > 0.5 || Math.abs(y - state.current.y) > 0.5) {
      state.current.x = x
      state.current.y = y
      const clampedX = Math.min(Math.max(x, 96), width - 96)
      element.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
  })

  return null
}

function SceneContent({
  environment,
  mobile,
  portrait,
  reducedMotion,
  lowPower,
  anchorRef,
  onReady,
}) {
  const { palette, season, hour } = environment
  const nightFactor = THREE.MathUtils.clamp(palette.starAlpha, 0, 1)
  const compact = mobile || portrait || lowPower

  return (
    <>
      <SceneReady onReady={onReady} />
      <RobotAnchor anchorRef={anchorRef} />
      <CameraRig mobile={mobile} portrait={portrait} reducedMotion={reducedMotion} />
      <SceneAtmosphere palette={palette} hour={hour} mobile={compact} />
      <Lights palette={palette} hour={hour} compact={compact} />
      <CloudSea palette={palette} reducedMotion={reducedMotion} mobile={compact} />
      <MovingClouds palette={palette} reducedMotion={reducedMotion} mobile={compact} />
      <DriftingIsland
        season={season}
        palette={palette}
        nightFactor={nightFactor}
        mobile={compact}
        reducedMotion={reducedMotion}
      />
      <Sparkles
        count={compact ? 22 : 56}
        scale={[8.5, 3.8, 6.5]}
        position={[0, 1.8, 0.4]}
        size={compact ? 1.5 : 2}
        speed={reducedMotion ? 0 : 0.28}
        opacity={0.42}
        color={nightFactor > 0.45 ? '#d8ffae' : '#fff1c3'}
        noise={1.2}
      />
      {!compact && (
        <Sparkles
          count={18}
          scale={[3.5, 4.5, 3]}
          position={[2.4, 2.2, -1.2]}
          size={3}
          speed={reducedMotion ? 0 : 0.16}
          opacity={0.3}
          color={palette.cloudHighlight}
          noise={1.7}
        />
      )}
      <Weather
        season={season}
        mobile={compact}
        nightFactor={nightFactor}
        reducedMotion={reducedMotion}
        bounds={compact ? 0.62 : 1}
      />
    </>
  )
}

/**
 * Pausing is done from inside the canvas on purpose. Passing `frameloop` as a
 * prop makes R3F re-configure the renderer on every toggle, which calls
 * setSize on the whole pipeline and can freeze the page for seconds.
 */
function ViewportGovernor({ paused }) {
  const setFrameloop = useThree((state) => state.setFrameloop)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    setFrameloop(paused ? 'demand' : 'always')
    if (!paused) {
      invalidate()
      return undefined
    }
    // A slow heartbeat keeps the WebGL context warm while the hero is off
    // screen, so coming back never pays a cold context or texture upload.
    const id = window.setInterval(() => invalidate(), 90)
    return () => window.clearInterval(id)
  }, [invalidate, paused, setFrameloop])

  return null
}

/**
 * One-shot adaptive quality: if the first ~4 seconds average under ~40 fps,
 * lower the device pixel ratio once. Doing it here (instead of via a state
 * change) avoids remounting the effect chain mid-session.
 */
function PerfGuard({ enabled }) {
  const setDpr = useThree((state) => state.setDpr)
  const samples = useRef({ total: 0, frames: 0, done: false })

  useFrame((_, delta) => {
    const state = samples.current
    if (!enabled || state.done) return
    state.total += delta
    state.frames += 1
    if (state.frames < 120) return
    state.done = true
    const average = state.total / state.frames
    if (average > 0.025) setDpr(1)
  })

  return null
}

const MemoSceneContent = memo(SceneContent)

export function HeroScene({
  environment,
  mobile,
  portrait = false,
  reducedMotion,
  lowPower = false,
  paused = false,
  anchorRef,
  onReady,
}) {
  const compact = mobile || portrait

  // These config objects are memoised because R3F re-configures the whole
  // renderer (including an expensive setSize) whenever a Canvas prop changes
  // identity. Inline objects would re-run that on every hero re-render.
  const dprConfig = useMemo(
    () => [1, lowPower ? 1.5 : mobile ? 2 : portrait ? 1.75 : 2],
    [lowPower, mobile, portrait],
  )
  const cameraConfig = useMemo(
    () => ({
      fov: mobile ? 46 : portrait ? 44 : 38,
      near: 0.1,
      far: 220,
      position: mobile ? [0, 3.7, 18.8] : portrait ? [0, 3.4, 15.4] : [0, 3.3, 13.2],
    }),
    [mobile, portrait],
  )
  const glConfig = useMemo(
    () => ({
      antialias: !compact && !lowPower,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    }),
    [compact, lowPower],
  )

  return (
    <Canvas
      className="hero-canvas-el"
      shadows={!compact && !lowPower}
      dpr={dprConfig}
      camera={cameraConfig}
      gl={glConfig}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = environment.palette.exposure
        gl.outputColorSpace = THREE.SRGBColorSpace
      }}
    >
      <ViewportGovernor paused={paused} />
      <PerfGuard enabled={!compact && !lowPower} />
      <Suspense fallback={null}>
        <MemoSceneContent
          environment={environment}
          mobile={mobile}
          portrait={portrait}
          reducedMotion={reducedMotion}
          lowPower={lowPower}
          anchorRef={anchorRef}
          onReady={onReady}
        />
      </Suspense>
    </Canvas>
  )
}
