import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, CloudMoon, CloudSun, Flower2, Leaf, Moon, Snowflake, Sun } from 'lucide-react'
import { site } from '@/config/site'
import { useIsMobile, useIsPortrait, useReducedMotion, useWebGLSupport } from '@/hooks/useMediaQuery'
import { FloatingGallery } from './FloatingGallery'
import { RobotCompanion } from './RobotCompanion'

const HeroScene = lazy(() => import('@/three/HeroScene').then((module) => ({ default: module.HeroScene })))

const seasonIcons = {
  spring: Flower2,
  summer: Sun,
  autumn: Leaf,
  winter: Snowflake,
}

const phaseIcons = {
  night: Moon,
  morning: CloudSun,
  day: Sun,
  evening: CloudMoon,
}

class SceneBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('The 3D scene could not start, showing the atmospheric fallback.', error)
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

function detectLowPowerGraphics() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return true
    const extension = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = extension
      ? String(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL))
      : ''
    if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return true
  } catch {
    return true
  }
  const cores = navigator.hardwareConcurrency ?? 8
  const memory = navigator.deviceMemory ?? 8
  return cores <= 4 || memory <= 4
}

function FallbackWorld({ environment }) {
  return (
    <div
      className="hero-fallback"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgba(5,10,9,.12), rgba(5,10,9,.45) 58%, #070b09 100%), url(images/cloudscape.jpg)',
      }}
    >
      <div className="hero-fallback__sun" aria-hidden="true" />
      <div className="hero-fallback__island" aria-hidden="true" />
      <div className="hero-fallback__grain" aria-hidden="true" />
      <span className="hero-fallback__note">
        {environment.season.name} · {environment.phase.label}
      </span>
    </div>
  )
}

const copyVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.19, 1, 0.22, 1] } },
}

const letterVariants = {
  hidden: { y: '110%', rotate: 4 },
  visible: (index) => ({
    y: '0%',
    rotate: 0,
    transition: { duration: 1.1, delay: 0.24 + index * 0.06, ease: [0.19, 1, 0.22, 1] },
  }),
}

export function Hero({ environment, ready, onNavigate }) {
  const webgl = useWebGLSupport()
  const mobile = useIsMobile()
  const portrait = useIsPortrait()
  const reducedMotion = useReducedMotion()
  const lowPower = useMemo(detectLowPowerGraphics, [])
  const [sceneReady, setSceneReady] = useState(false)
  const [inView, setInView] = useState(true)
  const heroRef = useRef(null)
  const robotAnchorRef = useRef(null)
  const SeasonIcon = seasonIcons[environment.season.key] ?? Flower2
  const PhaseIcon = phaseIcons[environment.phase.key] ?? Sun

  // Stable callbacks keep the memoised 3D scene from re-rendering when the
  // hero's UI state (for example the in-view flag) changes.
  const handleSceneReady = useCallback(() => setSceneReady(true), [])

  // The 3D world is expensive; when it scrolls away we stop the render loop
  // entirely instead of drawing frames nobody can see.
  useEffect(() => {
    const node = heroRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        const visible = entry.isIntersecting && entry.intersectionRatio > 0.02
        setInView((current) => (current === visible ? current : visible))
      },
      { threshold: [0, 0.02, 0.25] },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section className={`hero ${sceneReady ? 'has-live-scene' : ''}`} id="home" ref={heroRef}>
      <div className="hero__scene" aria-hidden="true">
        <FallbackWorld environment={environment} />
        {webgl && (
          <div className={`hero__canvas-shell ${sceneReady ? 'is-ready' : ''}`}>
            <SceneBoundary fallback={null}>
              <Suspense fallback={null}>
                {ready && (
                  <HeroScene
                    environment={environment}
                    mobile={mobile}
                    portrait={portrait}
                    reducedMotion={reducedMotion}
                    lowPower={lowPower}
                    paused={!inView}
                    anchorRef={robotAnchorRef}
                    onReady={handleSceneReady}
                  />
                )}
              </Suspense>
            </SceneBoundary>
          </div>
        )}
        <div className="hero__vignette" />
        <div className="hero__grain" />
      </div>

      <div className="hero__copy">
        <motion.div
          className="hero__kicker"
          variants={copyVariants}
          initial="hidden"
          animate={ready ? 'visible' : 'hidden'}
        >
          <span className="hero__kicker-line" />
          <span>{site.hero.kicker}</span>
          <span className="hero__kicker-index">PORTFOLIO / 2026</span>
        </motion.div>

        <h1 className="hero__title" aria-label="Oakar — Chinese Translator">
          <span className="hero__title-word">
            {site.name.display.split('').map((letter, index) => (
              <span className="hero__letter-mask" key={`${letter}-${index}`}>
                <motion.span
                  className="hero__letter"
                  custom={index}
                  variants={letterVariants}
                  initial="hidden"
                  animate={ready ? 'visible' : 'hidden'}
                >
                  {letter}
                </motion.span>
              </span>
            ))}
            <motion.span
              className="hero__sparkle"
              initial={{ opacity: 0, scale: 0.4, rotate: -90 }}
              animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
              transition={{ delay: 1.1, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 70 70" fill="none">
                <path d="M35 2C37 25 45 33 68 35C45 37 37 45 35 68C33 45 25 37 2 35C25 33 33 25 35 2Z" fill="currentColor" />
                <path d="M60 4C60.7 12.5 63.7 15.5 72 16C63.7 16.5 60.7 19.5 60 28C59.3 19.5 56.3 16.5 48 16C56.3 15.5 59.3 12.5 60 4Z" fill="currentColor" opacity=".55" />
              </svg>
            </motion.span>
          </span>
          <motion.span
            className="hero__role"
            variants={copyVariants}
            initial="hidden"
            animate={ready ? 'visible' : 'hidden'}
            transition={{ delay: 0.68, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
          >
            <span>CHINESE</span>
            <span>TRANSLATOR</span>
            <span className="hero__signature">{site.name.signature}</span>
          </motion.span>
        </h1>

        <motion.div
          className="hero__intro"
          variants={copyVariants}
          initial="hidden"
          animate={ready ? 'visible' : 'hidden'}
          transition={{ delay: 0.8, duration: 0.9 }}
        >
          <p className="hero__tagline">
            {site.hero.tagline}
          </p>
          <p className="hero__tagline-zh">{site.hero.taglineZh}</p>
        </motion.div>

        <motion.div
          className="hero__actions"
          variants={copyVariants}
          initial="hidden"
          animate={ready ? 'visible' : 'hidden'}
          transition={{ delay: 1, duration: 0.9 }}
        >
          <a
            className="button button--ghost"
            href="#about"
            onClick={(event) => {
              event.preventDefault()
              onNavigate('#about')
            }}
          >
            <span>Enter my world</span>
            <span className="button__icon">
              <ArrowDown size={15} strokeWidth={1.8} />
            </span>
          </a>
          <button className="hero__text-link" onClick={() => onNavigate('#contact')}>
            Start a conversation
            <ArrowUpRight size={15} strokeWidth={1.7} />
          </button>
        </motion.div>
      </div>

      <motion.div
        className="hero__environment"
        initial={{ opacity: 0, y: 12 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 1.2, duration: 0.9 }}
      >
        <span className="hero__environment-time">{environment.formattedTime}</span>
        <span className="hero__environment-divider" />
        <span className="hero__environment-item">
          <SeasonIcon size={14} strokeWidth={1.6} />
          {environment.season.name} <span className="hero__zh">{environment.season.nameZh}</span>
        </span>
        <span className="hero__environment-divider" />
        <span className="hero__environment-item">
          <PhaseIcon size={14} strokeWidth={1.6} />
          {environment.phase.label}
        </span>
      </motion.div>

      <motion.div
        className="hero__side-note"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.4, duration: 1 }}
      >
        <span>连接语言，沟通世界。</span>
        <span className="hero__side-line" />
        <span>BRIDGING WORLDS</span>
      </motion.div>

      <RobotCompanion
        anchorRef={robotAnchorRef}
        active={sceneReady && inView && ready}
        reducedMotion={reducedMotion}
      />

      <FloatingGallery />
    </section>
  )
}
