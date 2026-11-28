import { useEffect, useState } from 'react'

/** The five page sections, in document order. */
export const SECTION_IDS = ['home', 'about', 'services', 'portfolio', 'contact']

/**
 * One IntersectionObserver for the whole app, shared by the navigation and
 * the side rail so both always agree on where the visitor is.
 */
export function useActiveSection(ids = SECTION_IDS, rootMargin = '-30% 0px -55% 0px') {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean)
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target?.id) setActive(visible[0].target.id)
      },
      { rootMargin, threshold: [0.04, 0.25, 0.6] },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [ids, rootMargin])

  return active
}