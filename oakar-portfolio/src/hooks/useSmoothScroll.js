import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/hooks/useMediaQuery'

gsap.registerPlugin(ScrollTrigger)

/**
 * Lenis + GSAP ScrollTrigger, with a native escape hatch for users who
 * prefer reduced motion. Anchor clicks are intercepted globally so the
 * floating navigation feels connected to the page.
 */
export function useSmoothScroll() {
  const lenisRef = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null
      return undefined
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
      anchors: false,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onClick = (event) => {
      const anchor = event.target.closest?.('a[href^="#"]')
      if (!anchor) return
      const id = anchor.getAttribute('href')
      if (!id || id === '#') return
      const target = document.querySelector(id)
      if (!target) return
      event.preventDefault()
      lenis.scrollTo(target, { offset: id === '#home' ? 0 : -12, duration: 1.4 })
      window.history.replaceState(null, '', id)
    }

    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.vars?.id?.startsWith('oakar')) trigger.kill()
      })
    }
  }, [reducedMotion])

  const scrollTo = (target) => {
    const element = typeof target === 'string' ? document.querySelector(target) : target
    if (!element) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(element, { offset: -12, duration: 1.4 })
    } else {
      element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  return { scrollTo, lenis: lenisRef }
}
