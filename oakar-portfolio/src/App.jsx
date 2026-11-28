import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEnvironment } from '@/hooks/useEnvironment'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { useActiveSection } from '@/hooks/useActiveSection'
import { initScrollEffects } from '@/animations/scrollEffects'
import { Navbar } from '@/components/Navbar'
import { Hero } from '@/components/Hero'
import { About } from '@/components/About'
import { ScrollTicker } from '@/components/ScrollTicker'
import { Services } from '@/components/Services'
import { Portfolio } from '@/components/Portfolio'
import { Contact } from '@/components/Contact'
import { Footer } from '@/components/Footer'
import { ScrollProgress } from '@/components/ScrollProgress'
import { SectionRail } from '@/components/SectionRail'
import { Preloader } from '@/components/Preloader'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const environment = useEnvironment()
  const reducedMotion = useReducedMotion()
  const { scrollTo, lenis } = useSmoothScroll()
  const [loading, setLoading] = useState(true)
  const root = useRef(null)
  const active = useActiveSection()

  const onNavigate = useCallback(
    (target) => {
      scrollTo(target)
    },
    [scrollTo],
  )

  const finishLoading = useCallback(() => setLoading(false), [])

  useEffect(() => {
    document.body.classList.toggle('is-loading', loading)
    if (loading) {
      lenis.current?.stop()
    } else {
      lenis.current?.start()
      const timeout = window.setTimeout(() => ScrollTrigger.refresh(), 500)
      return () => window.clearTimeout(timeout)
    }
    return undefined
  }, [loading, lenis])

  useEffect(() => {
    if (loading || reducedMotion || !root.current) return undefined
    const context = gsap.context(() => {
      gsap.to('.hero__copy', {
        yPercent: -13,
        opacity: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: '72% top',
          scrub: 1.1,
        },
      })
      gsap.to('.hero__environment, .hero__side-note, .hero__scroll-cue', {
        opacity: 0,
        y: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: '42% top',
          scrub: 0.8,
        },
      })
      gsap.to('.hero__scene', {
        scale: 1.045,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.4,
        },
      })
      gsap.to('.hero-gallery', {
        yPercent: 9,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      })
    }, root)

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const timeout = window.setTimeout(refresh, 900)

    return () => {
      window.removeEventListener('load', refresh)
      window.clearTimeout(timeout)
      context.revert()
    }
  }, [loading, reducedMotion])

  // The scroll choreography for every section below the hero. It is created
  // once the preloader hands over, so it measures the final layout.
  useEffect(() => {
    if (loading || !root.current) return undefined
    const cleanup = initScrollEffects(root.current, { reducedMotion })
    const timeout = window.setTimeout(() => ScrollTrigger.refresh(), 350)
    return () => {
      window.clearTimeout(timeout)
      cleanup()
    }
  }, [loading, reducedMotion])

  useEffect(() => {
    if (!loading) {
      window.scrollTo(0, 0)
    }
  }, [loading])

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="site"
        ref={root}
        data-season={environment.season.key}
        data-phase={environment.phase.key}
      >
        <a className="skip-link" href="#about">
          Skip to content
        </a>
        <ScrollProgress />
        <Navbar environment={environment} onNavigate={onNavigate} active={active} />
        <SectionRail active={active} onNavigate={onNavigate} />
        <main>
          <Hero environment={environment} ready={!loading} onNavigate={onNavigate} />
          <About />
          <ScrollTicker variant="lime" direction={1} />
          <Services onNavigate={onNavigate} />
          <ScrollTicker variant="ghost" direction={-1} />
          <Portfolio onNavigate={onNavigate} />
          <ScrollTicker variant="lime" direction={1} />
          <Contact environment={environment} />
        </main>
        <Footer onNavigate={onNavigate} />

        <AnimatePresence>{loading && <Preloader onComplete={finishLoading} />}</AnimatePresence>
      </div>
    </MotionConfig>
  )
}