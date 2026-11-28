import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { site } from '@/config/site'
import { FacebookIcon, TelegramIcon, TikTokIcon } from './BrandIcons'

export function Footer({ onNavigate }) {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__top shell">
        <button className="footer__brand" onClick={() => onNavigate('#home')} aria-label="Back to top">
          <span className="footer__mark">✦</span>
          <span>OAKAR</span>
        </button>
        <p className="footer__line">
          {site.footer.chinese}
          <span>{site.footer.line}</span>
        </p>
        <button className="footer__to-top" onClick={() => onNavigate('#home')}>
          Back to the island
          <span>
            <ArrowUp size={16} strokeWidth={1.6} />
          </span>
        </button>
      </div>

      <div className="footer__bottom shell">
        <span>© {year} OAKAR MOE MYINT</span>
        <nav className="footer__nav" aria-label="Footer navigation">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(event) => {
                event.preventDefault()
                onNavigate(item.href)
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="footer__socials">
          <a href={site.socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
            <FacebookIcon size={16} />
          </a>
          <a href={site.socials.telegram} target="_blank" rel="noreferrer" aria-label="Telegram">
            <TelegramIcon size={16} />
          </a>
          <a href={site.socials.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok">
            <TikTokIcon size={16} />
          </a>
          <a href={`mailto:${site.email}`} aria-label="Email">
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
