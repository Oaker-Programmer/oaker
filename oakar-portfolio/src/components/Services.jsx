import { useCallback, useRef } from 'react'
import {
  ArrowLeftRight,
  ArrowUpRight,
  Captions,
  FileText,
  HeartHandshake,
  Languages,
  MessagesSquare,
  Sparkles,
} from 'lucide-react'
import { services } from '@/config/services'
import BorderGlow from './ui/BorderGlow'
import { Reveal, RevealText, SectionKicker } from './ui/Reveal'

const icons = {
  Languages,
  ArrowLeftRight,
  MessagesSquare,
  FileText,
  Captions,
  HeartHandshake,
}

/** Edge colours sampled from the site palette: lime, sea glass, soft violet. */
const CARD_GLOW_COLORS = ['#d8ff3e', '#8fd0c9', '#a597bd']

function ServiceCard({ service, index, onContact }) {
  const card = useRef(null)
  const Icon = icons[service.icon] ?? Languages

  const handleSurfaceMove = useCallback(({ nx, ny, x, y }) => {
    const node = card.current
    if (!node) return
    node.style.setProperty('--spot-x', `${x}px`)
    node.style.setProperty('--spot-y', `${y}px`)
    node.style.setProperty('--rx', `${(ny - 0.5) * -5}deg`)
    node.style.setProperty('--ry', `${(nx - 0.5) * 6}deg`)
  }, [])

  const handlePointerLeave = useCallback(() => {
    const node = card.current
    if (!node) return
    node.style.setProperty('--rx', '0deg')
    node.style.setProperty('--ry', '0deg')
  }, [])

  return (
    <div className="service-card-wrap" data-scroll-card>
      <BorderGlow
        ref={card}
        className="service-card"
        glowColor="74 100 60"
        backgroundColor="#0c120f"
        borderRadius={18}
        glowRadius={30}
        glowIntensity={1.05}
        coneSpread={22}
        colors={CARD_GLOW_COLORS}
        onSurfaceMove={handleSurfaceMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="service-card__body">
          <span className="service-card__spotlight" aria-hidden="true" />
          <div className="service-card__top">
            <span className="service-card__number">{service.number}</span>
            <span className="service-card__icon">
              <Icon size={22} strokeWidth={1.45} />
            </span>
          </div>
          <div className="service-card__title-row">
            <div>
              <h3>{service.title}</h3>
              <span className="service-card__zh">{service.titleZh}</span>
            </div>
            <button className="icon-button" onClick={onContact} aria-label={`Ask about ${service.title}`}>
              <ArrowUpRight size={18} strokeWidth={1.5} />
            </button>
          </div>
          <p className="service-card__description">{service.description}</p>
          <div className="service-card__tags">
            {service.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <span className="service-card__edge" aria-hidden="true" />
        </div>
      </BorderGlow>
    </div>
  )
}

export function Services({ onNavigate }) {
  const contact = () => onNavigate?.('#contact')

  return (
    <section className="section services" id="services">
      <div className="services__backdrop" aria-hidden="true" />
      <div className="shell">
        <SectionKicker index="02" english="SERVICES" chinese="翻译服务" />
        <div className="section-heading-row">
          <h2 className="display-heading section-heading">
            <RevealText>Words that</RevealText>
            <RevealText delay={0.08}>
              <em>travel well.</em>
            </RevealText>
          </h2>
          <Reveal className="section-heading-side" delay={0.2}>
            <p>
              Language is more than an exchange of words. Every project begins with listening — to the
              meaning, the tone, and the person behind it.
            </p>
            <span className="section-heading-side__mark">
              <Sparkles size={14} /> 译 · TRANSLATE WITH CARE
            </span>
          </Reveal>
        </div>

        <div className="services__grid">
          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} onContact={contact} />
          ))}
        </div>

        <Reveal className="services__cta" delay={0.12}>
          <div className="services__cta-copy">
            <span className="eyebrow">SOMETHING ELSE IN MIND?</span>
            <p data-split-lines>Some stories do not fit neatly into a category. Tell me what you are carrying.</p>
          </div>
          <button className="button button--lime" onClick={contact}>
            <span>Let&apos;s talk about it</span>
            <span className="button__icon">
              <ArrowUpRight size={16} strokeWidth={1.8} />
            </span>
          </button>
        </Reveal>
      </div>
    </section>
  )
}
