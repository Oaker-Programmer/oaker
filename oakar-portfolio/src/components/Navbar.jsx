import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { site } from '@/config/site'
import { FacebookIcon, TelegramIcon } from './BrandIcons'

export function Navbar({ environment, onNavigate, active = 'home' }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const navigate = (href) => {
    setOpen(false)
    onNavigate?.(href)
  }

  return (
    <>
      <header className={`navbar ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
        <div className="navbar__inner">
          <button className="logo" onClick={() => navigate('#home')} aria-label="Oakar — back to home">
            <span className="logo__mark" aria-hidden="true">
              <span>✦</span>
            </span>
            <span className="logo__word">OAKAR</span>
            <span className="logo__cn">杨</span>
          </button>

          <nav className="navbar__links" aria-label="Primary navigation">
            <span className="navbar__glass" aria-hidden="true" />
            {site.nav.map((item) => {
              const id = item.href.replace('#', '')
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`navbar__link ${active === id ? 'is-active' : ''}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === id ? 'page' : undefined}
                >
                  <span className="navbar__dot" aria-hidden="true" />
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="navbar__actions">
            <div className="navbar__status" title="Your local environment">
              <span className={`status-dot ${environment.phase.key}`} />
              <span>{environment.season.name}</span>
              <span className="navbar__status-separator">/</span>
              <span>{environment.phase.label}</span>
            </div>
            <button className="button button--lime button--small navbar__cta" onClick={() => navigate('#contact')}>
              <span>Contact me</span>
              <ArrowUpRight size={15} strokeWidth={1.8} />
            </button>
            <button
              className="navbar__menu"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            id="mobile-menu"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.65, ease: [0.19, 1, 0.22, 1] }}
          >
            <div className="mobile-menu__grid" aria-hidden="true" />
            <div className="mobile-menu__meta">
              <span>OAKAR MOE MYINT</span>
              <span>{environment.formattedTime} · LOCAL</span>
            </div>
            <nav className="mobile-menu__nav" aria-label="Mobile navigation">
              {site.nav.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  className="mobile-menu__link"
                  onClick={() => navigate(item.href)}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.055, duration: 0.45 }}
                >
                  <span className="mobile-menu__number">0{index + 1}</span>
                  <span>{item.label}</span>
                  <ArrowUpRight size={24} strokeWidth={1.25} />
                </motion.a>
              ))}
            </nav>
            <div className="mobile-menu__bottom">
              <div>
                <span className="eyebrow">SAY HELLO</span>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </div>
              <div className="mobile-menu__socials">
                <a href={site.socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <FacebookIcon />
                </a>
                <a href={site.socials.telegram} target="_blank" rel="noreferrer" aria-label="Telegram">
                  <TelegramIcon />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
