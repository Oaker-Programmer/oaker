import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Mobile browsers resize the viewport when the URL bar hides; without this,
// every one of those resizes would re-measure and re-fire scroll triggers.
ScrollTrigger.config({ ignoreMobileResize: true })

/**
 * Scroll choreography for the portfolio.
 *
 * Everything here is transform/opacity only, runs once for entrances, and is
 * skipped entirely for visitors who prefer reduced motion. The scrub effects
 * are desktop/tablet only; phones keep the entrance animations but not the
 * continuous parallax, which is what costs frames on a phone.
 */
export function initScrollEffects(root, { reducedMotion = false } = {}) {
  if (!root || reducedMotion) return () => {}

  const context = gsap.context(() => {
    /* ---------------------------------------------------------- entrances */
    const entrance = (selector, options = {}) => {
      const elements = gsap.utils.toArray(selector)
      if (!elements.length) return
      gsap.set(elements, {
        opacity: 0,
        y: options.y ?? 46,
        rotateX: options.rotateX ?? 0,
        scale: options.scale ?? 1,
        transformOrigin: options.origin ?? '50% 100%',
        willChange: 'transform, opacity',
      })
      // If the page was opened already scrolled (browser scroll restoration),
      // anything above the viewport must not stay hidden.
      elements.forEach((element) => {
        if (element.getBoundingClientRect().bottom < 0) {
          gsap.set(element, { opacity: 1, y: 0, rotateX: 0, scale: 1 })
        }
      })
      ScrollTrigger.batch(elements, {
        start: 'top 92%',
        once: true,
        batchMax: options.batchMax ?? 5,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: options.duration ?? 1.05,
            stagger: options.stagger ?? 0.085,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'willChange',
          }),
      })
    }

    entrance('[data-scroll-card]', { y: 58, rotateX: 9, scale: 0.965 })
    entrance('[data-scroll-item]', { y: 34, duration: 0.85, stagger: 0.07, batchMax: 7 })

    /* ------------------------------------------------- kicker line drawing */
    gsap.utils.toArray('.section-kicker').forEach((kicker) => {
      const line = kicker.querySelector('.section-kicker__line')
      const index = kicker.querySelector('.section-kicker__index')
      const label = kicker.querySelector('.section-kicker__english')
      const chinese = kicker.querySelector('.section-kicker__chinese')
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: kicker, start: 'top 93%', once: true },
      })
      if (line) {
        timeline.from(line, { scaleX: 0, transformOrigin: 'left center', duration: 0.9, ease: 'power3.inOut' }, 0)
      }
      if (index) {
        timeline.from(index, { scale: 0.3, opacity: 0, duration: 0.7, ease: 'back.out(2)' }, 0.15)
      }
      if (label) {
        timeline.from(label, { yPercent: 90, opacity: 0, duration: 0.75, ease: 'power3.out' }, 0.2)
      }
      if (chinese) {
        timeline.from(chinese, { yPercent: 60, opacity: 0, duration: 0.75, ease: 'power3.out' }, 0.3)
      }
    })

    /* --------------------------------------------------- line-by-line text */
    const splitSelector = '[data-split-lines]'
    gsap.utils.toArray(splitSelector).forEach((element) => {
      SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        linesClass: 'scroll-line',
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.05,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          }),
      })
    })

    /* ------------------------------------------------------ small details */
    const notes = gsap.utils.toArray('.about-note__value')
    if (notes.length) {
      gsap.from(notes, {
        y: 20,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about__notes', start: 'top 88%', once: true },
      })
    }

    const quote = document.querySelector('.about__quote')
    if (quote) {
      gsap.from(quote, {
        y: 30,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: { trigger: quote, start: 'top 90%', once: true },
      })
    }

    const qr = document.querySelector('.contact-card__qr')
    if (qr) {
      gsap.from(qr, {
        scale: 0.88,
        rotate: -4,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-card', start: 'top 86%', once: true },
      })
    }

    const signature = document.querySelector('.contact-card__signature')
    if (signature) {
      gsap.from(signature, {
        xPercent: 14,
        opacity: 0,
        duration: 1,
        delay: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-card', start: 'top 86%', once: true },
      })
    }

    const footerParts = gsap.utils.toArray('.footer__top > *, .footer__bottom > *')
    if (footerParts.length) {
      gsap.from(footerParts, {
        y: 18,
        opacity: 0,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.footer', start: 'top 96%', once: true },
      })
    }

    /* ------------------------------------------------------------ tickers */
    gsap.utils.toArray('[data-ticker]').forEach((track) => {
      const direction = Number(track.dataset.ticker) || 1
      gsap.fromTo(
        track,
        { xPercent: direction > 0 ? -22 : -34 },
        {
          xPercent: direction > 0 ? -34 : -22,
          ease: 'none',
          scrollTrigger: {
            trigger: track.closest('.ticker') ?? track,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      )
    })

    /* ---------------------------------------------------------- parallax */
    const parallax = (selector, vars) => {
      const elements = gsap.utils.toArray(selector)
      if (!elements.length) return
      elements.forEach((element) => {
        gsap.fromTo(
          element,
          { yPercent: vars.from },
          {
            yPercent: vars.to,
            ease: 'none',
            scrollTrigger: {
              trigger: vars.trigger ?? element,
              start: vars.start ?? 'top bottom',
              end: vars.end ?? 'bottom top',
              scrub: vars.scrub ?? 0.7,
            },
          },
        )
      })
    }

    const media = gsap.matchMedia()
    media.add('(min-width: 768px)', () => {
      parallax('.about__ghost-copy', { from: 6, to: -10, trigger: '.about', scrub: 0.9 })
      parallax('.about__aura', { from: -6, to: 12, trigger: '.about', scrub: 1 })
      parallax('.portfolio__aura', { from: 10, to: -12, trigger: '.portfolio', scrub: 1 })
      parallax('.project-card__media', { from: -7, to: 7 })
      parallax('.portrait-card__media', { from: -4.5, to: 4.5, trigger: '.portrait-card' })
      parallax('.contact__sky', { from: -5, to: 5, trigger: '.contact', scrub: 1 })
    })

    // A gentler version on phones: only the decorative layers move, and only
    // a little, so the cost stays close to zero.
    media.add('(max-width: 767px)', () => {
      parallax('.about__ghost-copy', { from: 3, to: -5, trigger: '.about', scrub: 1 })
      parallax('.project-card__media', { from: -3, to: 3 })
    })
  }, root)

  return () => context.revert()
}