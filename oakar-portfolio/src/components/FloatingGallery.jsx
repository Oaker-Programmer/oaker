import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Sparkles, X } from 'lucide-react'
import { galleryImages } from '@/config/gallery'
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery'

const AUTO_SPEED_DESKTOP = 30 // px per second, content drifting left
const AUTO_SPEED_MOBILE = 22
const STEER_STRENGTH = 2.2
const DRAG_INERTIA_DECAY = 0.06 // fraction of velocity kept after one second
const CLICK_SLOP = 8 // px of drag that still counts as a tap
const DRAG_START_SLOP = 5 // px of movement before a press becomes a drag

function GalleryCard({ image, index, duplicate, onSelect }) {
  const inner = useRef(null)

  const handleMove = (event) => {
    const node = inner.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    node.style.setProperty('--rx', `${(0.5 - y) * 11}deg`)
    node.style.setProperty('--ry', `${(x - 0.5) * 13}deg`)
    node.style.setProperty('--mx', `${x * 100}%`)
    node.style.setProperty('--my', `${y * 100}%`)
  }

  const handleLeave = () => {
    if (!inner.current) return
    inner.current.style.setProperty('--rx', '0deg')
    inner.current.style.setProperty('--ry', '0deg')
  }

  const photoClass = image.ratio
    ? image.ratio >= 1.5
      ? ' gallery-card--photo-wide'
      : image.ratio <= 0.66
        ? ' gallery-card--photo-tall'
        : ' gallery-card--photo'
    : ''

  const classes = `gallery-card gallery-card--${image.size}${photoClass}`

  return (
    <article className={classes} style={{ '--i': index, '--ratio': image.ratio ?? 1 }}>
      <button
        ref={inner}
        type="button"
        className="gallery-card__inner"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={() => onSelect(image)}
        aria-label={`View ${image.title}, ${image.category}`}
        tabIndex={duplicate ? -1 : 0}
        aria-hidden={duplicate || undefined}
      >
        <img
          src={image.src}
          alt={duplicate ? '' : image.alt}
          loading={index < 6 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
        <span className="gallery-card__shade" aria-hidden="true" />
        <span className="gallery-card__shine" aria-hidden="true" />
        <span className="gallery-card__meta">
          <span className="gallery-card__category">{image.category}</span>
          <span className="gallery-card__title">{image.title}</span>
          <span className="gallery-card__zh">{image.titleZh}</span>
        </span>
        <span className="gallery-card__icon" aria-hidden="true">
          <ArrowUpRight size={14} strokeWidth={1.8} />
        </span>
        <span className="gallery-card__index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
      </button>
    </article>
  )
}

function GalleryLightbox({ image, onClose }) {
  useEffect(() => {
    if (!image) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [image, onClose])

  return createPortal(
    <AnimatePresence>
      {image && (
        <motion.div
          className="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={image.title}
          onClick={onClose}
        >
          <motion.div
            className="lightbox__frame"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <button className="lightbox__close" onClick={onClose} aria-label="Close image">
              <X size={20} />
            </button>
            <div className="lightbox__image-wrap">
              <img src={image.src} alt={image.alt} />
            </div>
            <div className="lightbox__caption">
              <div>
                <span className="eyebrow">{image.category}</span>
                <h3>{image.title}</h3>
              </div>
              <span className="lightbox__zh">{image.titleZh}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/**
 * The ribbon keeps drifting on its own, and can be dragged with a mouse or a
 * finger. Releasing hands the remaining momentum to inertia, which then fades
 * back into the automatic drift. All movement happens in one rAF loop that
 * writes a single transform, and the loop sleeps whenever the ribbon is off
 * screen or the tab is hidden.
 */
export function FloatingGallery() {
  const [selected, setSelected] = useState(null)
  const mobile = useIsMobile()
  const reducedMotion = useReducedMotion()

  const marquee = useRef(null)
  const track = useRef(null)
  const firstSet = useRef(null)
  const state = useRef({
    pos: 0,
    velocity: 0,
    autoSpeed: 0,
    steer: 0,
    dragging: false,
    pressed: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    travelled: 0,
    dragEndedAt: 0,
    width: 0,
    rendered: Number.NaN,
  })

  const close = () => setSelected(null)

  useEffect(() => {
    state.current.autoSpeed = reducedMotion ? 0 : mobile ? AUTO_SPEED_MOBILE : AUTO_SPEED_DESKTOP
  }, [mobile, reducedMotion])

  useEffect(() => {
    const marqueeEl = marquee.current
    const trackEl = track.current
    const setEl = firstSet.current
    if (!marqueeEl || !trackEl || !setEl) return undefined

    const s = state.current
    let frame = 0
    let active = true
    let last = 0

    const measure = () => {
      const width = setEl.offsetWidth
      if (width > 0) s.width = width
    }

    const render = () => {
      const width = s.width
      if (!width) return
      let wrapped = s.pos % width
      if (wrapped < 0) wrapped += width
      // `rendered` starts as NaN, and NaN comparisons are always false, so the
      // first frame is written by testing the inverse condition.
      if (!(Math.abs(wrapped - s.rendered) <= 0.04)) {
        s.rendered = wrapped
        trackEl.style.transform = `translate3d(${-wrapped.toFixed(2)}px, 0, 0)`
      }
    }

    const tick = (now) => {
      if (!active) return
      frame = requestAnimationFrame(tick)
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016
      last = now

      if (s.dragging) {
        // Position comes straight from the pointer; keep drift out of the way.
        s.velocity *= Math.pow(DRAG_INERTIA_DECAY, dt * 0.5)
      } else {
        const drift = s.autoSpeed * (1 + s.steer * STEER_STRENGTH)
        s.pos += (drift + s.velocity) * dt
        s.velocity *= Math.pow(DRAG_INERTIA_DECAY, dt)
        if (Math.abs(s.velocity) < 1.2) s.velocity = 0
      }

      render()
    }

    const start = () => {
      if (frame || !active) return
      last = 0
      frame = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    }

    measure()
    render()
    start()

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure()
            render()
          })
        : null
    resizeObserver?.observe(setEl)

    const intersection = new IntersectionObserver(
      (entries) => {
        active = entries.some((entry) => entry.isIntersecting)
        if (active) start()
        else stop()
      },
      { rootMargin: '120px 0px' },
    )
    intersection.observe(marqueeEl)

    const onVisibility = () => {
      active = !document.hidden
      if (active) start()
      else stop()
    }
    document.addEventListener('visibilitychange', onVisibility)

    // Pointer interaction -------------------------------------------------
    // A press only becomes a drag after a few pixels of movement. Capturing
    // the pointer on pointerdown (as this used to) retargets the click to the
    // marquee, so the card underneath never received it and its photo could
    // not be opened on a laptop.
    const onPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      start()
      s.pressed = true
      s.dragging = false
      s.pointerId = event.pointerId
      s.startX = event.clientX
      s.lastX = event.clientX
      s.lastTime = performance.now()
      s.travelled = 0
      s.velocity = 0
    }

    const onPointerMove = (event) => {
      if (!s.pressed || event.pointerId !== s.pointerId) return

      if (!s.dragging) {
        if (Math.abs(event.clientX - s.startX) < DRAG_START_SLOP) return
        s.dragging = true
        s.travelled = Math.abs(event.clientX - s.startX)
        marqueeEl.classList.add('is-dragging')
        try {
          marqueeEl.setPointerCapture(event.pointerId)
        } catch {
          /* capture is best-effort */
        }
      }

      const now = performance.now()
      const dt = Math.max((now - s.lastTime) / 1000, 0.001)
      const dx = event.clientX - s.lastX
      s.pos -= dx
      s.travelled += Math.abs(dx)
      const instant = -dx / dt
      s.velocity = s.velocity * 0.65 + instant * 0.35
      s.lastX = event.clientX
      s.lastTime = now
      render()
    }

    const endDrag = (event) => {
      const wasDragging = s.dragging
      s.pressed = false
      s.dragging = false
      s.pointerId = null
      marqueeEl.classList.remove('is-dragging')

      if (!wasDragging) return

      if (event?.pointerId !== undefined) {
        try {
          marqueeEl.releasePointerCapture(event.pointerId)
        } catch {
          /* nothing to release */
        }
      }
      // Clamp the throw so a fast flick stays elegant instead of wild.
      s.velocity = Math.max(-1600, Math.min(1600, s.velocity))
      s.dragEndedAt = performance.now()
      // In case the ribbon was scrolled out of view and the loop was asleep,
      // a drag should always wake it up again.
      start()
    }

    const onPointerEnter = (event) => {
      if (event.pointerType !== 'mouse') return
      marqueeEl.classList.add('is-hovered')
    }

    const onPointerLeave = (event) => {
      if (event.pointerType !== 'mouse') return
      marqueeEl.classList.remove('is-hovered')
      s.steer = 0
      if (!s.dragging) s.pressed = false
    }

    const onCursorSteer = (event) => {
      if (s.dragging || event.pointerType !== 'mouse') return
      const rect = marqueeEl.getBoundingClientRect()
      const relative = (event.clientX - rect.left) / rect.width
      s.steer = Math.max(-1, Math.min(1, (relative - 0.5) * 2))
    }

    marqueeEl.addEventListener('pointerdown', onPointerDown)
    marqueeEl.addEventListener('pointermove', onPointerMove)
    marqueeEl.addEventListener('pointermove', onCursorSteer)
    marqueeEl.addEventListener('pointerup', endDrag)
    marqueeEl.addEventListener('pointercancel', endDrag)
    marqueeEl.addEventListener('pointerenter', onPointerEnter)
    marqueeEl.addEventListener('pointerleave', onPointerLeave)

    return () => {
      stop()
      active = false
      resizeObserver?.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      marqueeEl.removeEventListener('pointerdown', onPointerDown)
      marqueeEl.removeEventListener('pointermove', onPointerMove)
      marqueeEl.removeEventListener('pointermove', onCursorSteer)
      marqueeEl.removeEventListener('pointerup', endDrag)
      marqueeEl.removeEventListener('pointercancel', endDrag)
      marqueeEl.removeEventListener('pointerenter', onPointerEnter)
      marqueeEl.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  // A drag should never be mistaken for a tap on a card. The check is time
  // boxed so keyboard activation (which has no pointerdown) always works.
  const handleClickCapture = useCallback((event) => {
    const { travelled, dragEndedAt } = state.current
    if (travelled > CLICK_SLOP && performance.now() - dragEndedAt < 450) {
      event.preventDefault()
      event.stopPropagation()
    }
  }, [])

  const renderSet = (duplicate) =>
    galleryImages.map((image, index) => (
      <GalleryCard
        key={`${duplicate ? 'clone-' : ''}${image.id}`}
        image={image}
        index={index}
        duplicate={duplicate}
        onSelect={setSelected}
      />
    ))

  return (
    <>
      <section className="hero-gallery" aria-label="Floating visual journal">
        <div className="hero-gallery__topline">
          <span className="hero-gallery__label">
            <Sparkles size={13} strokeWidth={1.5} />
            Visual journal <span>视觉日记</span>
          </span>
          <span className="hero-gallery__hint">
            Drag the ribbon to explore · move your cursor to steer · tap to open
          </span>
        </div>
        <div className="gallery-marquee" ref={marquee} onClickCapture={handleClickCapture}>
          <div className="gallery-track" ref={track}>
            <div className="gallery-set" ref={firstSet}>
              {renderSet(false)}
            </div>
            <div className="gallery-set" aria-hidden="true">
              {renderSet(true)}
            </div>
          </div>
        </div>
        <div className="hero-gallery__fade" aria-hidden="true" />
      </section>
      <GalleryLightbox image={selected} onClose={close} />
    </>
  )
}
