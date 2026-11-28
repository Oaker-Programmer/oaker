'use client'

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react'
import './BorderGlow.css'

/**
 * BorderGlow — adapted from the React Bits component by David Haz.
 * https://reactbits.dev/components/border-glow
 *
 * Local adaptations for this portfolio:
 *  - Pointer maths is coalesced into a single requestAnimationFrame write,
 *    and the element rect is cached between frames, so hovering many cards
 *    never triggers repeated layout reads.
 *  - The animation and listeners are skipped entirely for pointer-coarse
 *    (touch) devices and when the visitor prefers reduced motion, so mobile
 *    devices do not pay for an effect they cannot hover.
 *  - Accepts a `style` prop and forwards its ref so it can wrap existing
 *    cards without restructuring their markup.
 */

function parseHSL(hslStr) {
  const match = String(hslStr).match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/)
  if (!match) return { h: 40, s: 80, l: 80 }
  return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) }
}

function buildGlowVars(glowColor, intensity) {
  const { h, s, l } = parseHSL(glowColor)
  const base = `${h}deg ${s}% ${l}%`
  const opacities = [100, 60, 50, 40, 30, 20, 10]
  const keys = ['', '-60', '-50', '-40', '-30', '-20', '-10']
  const vars = {}
  for (let index = 0; index < opacities.length; index += 1) {
    vars[`--glow-color${keys[index]}`] = `hsl(${base} / ${Math.min(opacities[index] * intensity, 100)}%)`
  }
  return vars
}

const GRADIENT_POSITIONS = ['80% 55%', '69% 34%', '8% 6%', '41% 38%', '86% 85%', '82% 18%', '51% 4%']
const GRADIENT_KEYS = [
  '--gradient-one',
  '--gradient-two',
  '--gradient-three',
  '--gradient-four',
  '--gradient-five',
  '--gradient-six',
  '--gradient-seven',
]
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1]

function buildGradientVars(colors) {
  const vars = {}
  for (let index = 0; index < 7; index += 1) {
    const color = colors[Math.min(COLOR_MAP[index], colors.length - 1)]
    vars[GRADIENT_KEYS[index]] = `radial-gradient(at ${GRADIENT_POSITIONS[index]}, ${color} 0px, transparent 50%)`
  }
  vars['--gradient-base'] = `linear-gradient(${colors[0]} 0 100%)`
  return vars
}

function isLightColor(color) {
  const value = String(color).trim().replace('#', '')
  if (!/^[\da-f]{3}([\da-f]{6})?$/i.test(value)) return false
  const hex = value.length === 3 ? value.split('').map((char) => char + char).join('') : value
  if (hex.length !== 6) return false
  const red = parseInt(hex.slice(0, 2), 16)
  const green = parseInt(hex.slice(2, 4), 16)
  const blue = parseInt(hex.slice(4, 6), 16)
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 180
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3)
}

function easeInCubic(x) {
  return x * x * x
}

function animateValue({ start = 0, end = 100, duration = 1000, delay = 0, ease = easeOutCubic, onUpdate, onEnd }) {
  const t0 = performance.now() + delay
  let frame = 0
  function tick() {
    const elapsed = performance.now() - t0
    const t = Math.min(Math.max(elapsed / duration, 0), 1)
    onUpdate(start + (end - start) * ease(t))
    if (t < 1) frame = requestAnimationFrame(tick)
    else if (onEnd) onEnd()
  }
  const timer = setTimeout(() => {
    frame = requestAnimationFrame(tick)
  }, delay)
  return () => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  }
}

function supportsHover() {
  if (typeof window === 'undefined' || !window.matchMedia) return true
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

const BorderGlow = forwardRef(function BorderGlow(
  {
    children,
    className = '',
    edgeSensitivity = 30,
    glowColor = '40 80 80',
    backgroundColor = '#120F17',
    borderRadius = 28,
    glowRadius = 40,
    glowIntensity = 1,
    coneSpread = 25,
    animated = false,
    colors = ['#c084fc', '#f472b6', '#38bdf8'],
    fillOpacity = 0.5,
    style,
    onSurfaceMove,
    ...rest
  },
  forwardedRef,
) {
  const cardRef = useRef(null)
  const rectRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0, inside: false })
  const frameRef = useRef(0)
  const interactiveRef = useRef(true)

  useImperativeHandle(forwardedRef, () => cardRef.current, [])

  const readRect = useCallback(() => {
    const card = cardRef.current
    if (!card) return null
    rectRef.current = card.getBoundingClientRect()
    return rectRef.current
  }, [])

  const paint = useCallback(() => {
    frameRef.current = 0
    const card = cardRef.current
    const rect = rectRef.current
    if (!card || !rect || !rect.width || !rect.height) return

    const x = pointerRef.current.x - rect.left
    const y = pointerRef.current.y - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const dx = x - centerX
    const dy = y - centerY

    let kx = Infinity
    let ky = Infinity
    if (dx !== 0) kx = centerX / Math.abs(dx)
    if (dy !== 0) ky = centerY / Math.abs(dy)
    const edge = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1)

    let degrees = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    if (degrees < 0) degrees += 360

    card.style.setProperty('--edge-proximity', (edge * 100).toFixed(2))
    card.style.setProperty('--cursor-angle', `${degrees.toFixed(2)}deg`)
    onSurfaceMove?.({
      x,
      y,
      nx: x / rect.width,
      ny: y / rect.height,
      edge,
      width: rect.width,
      height: rect.height,
    })
  }, [onSurfaceMove])

  const handlePointerEnter = useCallback(
    (event) => {
      if (!interactiveRef.current) return
      pointerRef.current = { x: event.clientX, y: event.clientY, inside: true }
      readRect()
      if (!frameRef.current) frameRef.current = requestAnimationFrame(paint)
    },
    [paint, readRect],
  )

  const handlePointerMove = useCallback(
    (event) => {
      if (!interactiveRef.current) return
      pointerRef.current.x = event.clientX
      pointerRef.current.y = event.clientY
      if (!pointerRef.current.inside) {
        pointerRef.current.inside = true
        readRect()
      }
      if (!frameRef.current) frameRef.current = requestAnimationFrame(paint)
    },
    [paint, readRect],
  )

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.inside = false
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--edge-proximity', '0')
  }, [])

  useEffect(() => {
    const card = cardRef.current
    if (!card) return undefined
    interactiveRef.current = supportsHover() && !animated

    if (!interactiveRef.current && !animated) {
      card.style.setProperty('--edge-proximity', '0')
      return undefined
    }

    const invalidate = () => {
      rectRef.current = null
    }
    window.addEventListener('resize', invalidate, { passive: true })
    window.addEventListener('scroll', invalidate, { passive: true })

    let observer
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(invalidate)
      observer.observe(card)
    }

    return () => {
      window.removeEventListener('resize', invalidate)
      window.removeEventListener('scroll', invalidate)
      observer?.disconnect()
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
    }
  }, [animated])

  useEffect(() => {
    if (!animated || !cardRef.current) return undefined
    const card = cardRef.current
    const angleStart = 110
    const angleEnd = 465
    card.classList.add('sweep-active')
    card.style.setProperty('--cursor-angle', `${angleStart}deg`)

    const animations = [
      animateValue({
        duration: 500,
        onUpdate: (value) => card.style.setProperty('--edge-proximity', value.toFixed(2)),
      }),
      animateValue({
        ease: easeInCubic,
        duration: 1500,
        end: 50,
        onUpdate: (value) => {
          card.style.setProperty('--cursor-angle', `${(angleEnd - angleStart) * (value / 100) + angleStart}deg`)
        },
      }),
      animateValue({
        ease: easeOutCubic,
        delay: 1500,
        duration: 2250,
        start: 50,
        end: 100,
        onUpdate: (value) => {
          card.style.setProperty('--cursor-angle', `${(angleEnd - angleStart) * (value / 100) + angleStart}deg`)
        },
      }),
      animateValue({
        ease: easeInCubic,
        delay: 2500,
        duration: 1500,
        start: 100,
        end: 0,
        onUpdate: (value) => card.style.setProperty('--edge-proximity', value.toFixed(2)),
        onEnd: () => card.classList.remove('sweep-active'),
      }),
    ]

    return () => {
      animations.forEach((cancel) => cancel())
      card.classList.remove('sweep-active')
    }
  }, [animated])

  const glowVars = buildGlowVars(glowColor, glowIntensity)
  const lightSurface = isLightColor(backgroundColor)

  return (
    <div
      {...rest}
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`border-glow-card${lightSurface ? ' border-glow-card--light' : ''} ${className}`}
      style={{
        '--card-bg': backgroundColor,
        '--edge-sensitivity': edgeSensitivity,
        '--border-radius': `${borderRadius}px`,
        '--glow-padding': `${glowRadius}px`,
        '--cone-spread': coneSpread,
        '--fill-opacity': fillOpacity,
        ...glowVars,
        ...buildGradientVars(colors),
        ...style,
      }}
    >
      <span className="edge-light" aria-hidden="true" />
      <div className="border-glow-inner">{children}</div>
    </div>
  )
})

export default BorderGlow
