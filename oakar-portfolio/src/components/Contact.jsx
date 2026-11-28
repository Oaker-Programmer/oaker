import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Mail, Phone } from 'lucide-react'
import { site } from '@/config/site'
import { FacebookIcon, TelegramIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons'
import { Reveal, RevealText, SectionKicker } from './ui/Reveal'

function ContactForm() {
  const [values, setValues] = useState({ name: '', email: '', message: '' })
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(false)

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setError('')
    setOpened(false)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!values.name.trim() || !values.email.trim() || !values.message.trim()) {
      setError('Please fill in all three fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setError('That email address looks incomplete.')
      return
    }
    const subject = encodeURIComponent(`A note from ${values.name} — via oakar portfolio`)
    const body = encodeURIComponent(
      `Hello Oakar,\n\n${values.message}\n\n— ${values.name}\n${values.email}`,
    )
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
    setOpened(true)
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="contact-form__grid">
        <label className="field">
          <span>Your name</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={update('name')}
            placeholder="What should I call you?"
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={values.email}
            onChange={update('email')}
            placeholder="you@somewhere.com"
          />
        </label>
      </div>
      <label className="field">
        <span>A few words</span>
        <textarea
          name="message"
          rows="4"
          value={values.message}
          onChange={update('message')}
          placeholder="What would you like to carry across?"
        />
      </label>
      <div className="contact-form__footer">
        <button className="button button--lime" type="submit">
          <span>{opened ? 'Open your mail app' : 'Send a note'}</span>
          <span className="button__icon">
            {opened ? <Check size={16} /> : <ArrowUpRight size={16} />}
          </span>
        </button>
        <span className={`contact-form__note ${opened ? 'is-success' : ''}`} role="status" aria-live="polite">
          {error || (opened ? 'Your email app should be opening with the message ready.' : site.contact.formNote)}
        </span>
      </div>
    </form>
  )
}

export function Contact({ environment }) {
  const methods = useMemo(
    () => [
      {
        label: 'Facebook',
        value: 'Oakar Moe Myint',
        href: site.socials.facebook,
        icon: <FacebookIcon size={20} />,
        external: true,
      },
      {
        label: 'Telegram',
        value: 'Start a conversation',
        href: site.socials.telegram,
        icon: <TelegramIcon size={20} />,
        external: true,
      },
      {
        label: 'Email',
        value: site.email,
        href: `mailto:${site.email}`,
        icon: <Mail size={20} strokeWidth={1.5} />,
        external: false,
      },
    ],
    [],
  )

  return (
    <section className="section contact" id="contact">
      <div
        className="contact__sky"
        style={{ backgroundImage: 'url(images/cloudscape.jpg)' }}
        aria-hidden="true"
      />
      <div className="contact__veil" aria-hidden="true" />
      <div className="shell contact__shell">
        <SectionKicker index="04" english="CONTACT" chinese="联系" />

        <div className="contact__heading">
          <h2 className="display-heading contact__title">
            <RevealText>LET&apos;S CONNECT</RevealText>
            <RevealText delay={0.08}>
              <em>THROUGH LANGUAGE.</em>
            </RevealText>
          </h2>
          <Reveal className="contact__sub" delay={0.18}>
            <p>{site.contact.subtitle}</p>
            <span>{site.contact.subtitleZh}</span>
          </Reveal>
        </div>

        <div className="contact__grid">
          <Reveal className="contact__links" delay={0.1}>
            <span className="eyebrow">CHOOSE YOUR WAY IN</span>
            <div className="contact-methods">
              {methods.map((method, index) => (
                <motion.a
                  key={method.label}
                  href={method.href}
                  className="contact-method"
                  target={method.external ? '_blank' : undefined}
                  rel={method.external ? 'noreferrer' : undefined}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: index * 0.07, duration: 0.6 }}
                >
                  <span className="contact-method__icon">{method.icon}</span>
                  <span className="contact-method__body">
                    <span className="contact-method__label">{method.label}</span>
                    <span className="contact-method__value">{method.value}</span>
                  </span>
                  <span className="contact-method__arrow">
                    <ArrowUpRight size={17} strokeWidth={1.6} />
                  </span>
                </motion.a>
              ))}
            </div>

            <div className="contact__extras">
              <div>
                <span className="eyebrow">ELSEWHERE</span>
                <div className="contact__extra-links">
                  <a href={site.socials.tiktok} target="_blank" rel="noreferrer">
                    <TikTokIcon size={15} /> TikTok
                  </a>
                  <a href={site.phoneHref}>
                    <Phone size={14} /> {site.phone}
                  </a>
                  <a href={site.whatsapp} target="_blank" rel="noreferrer">
                    <WhatsAppIcon size={15} /> WhatsApp
                  </a>
                </div>
              </div>
              <div className="contact__local-time">
                <span className="eyebrow">MY LOCAL WORLD</span>
                <span className="contact__clock">{environment.formattedTime}</span>
                <span className="contact__world-label">
                  {environment.season.name} {environment.season.nameZh} · {environment.phase.label}
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal className="contact-card" delay={0.2}>
            <div className="contact-card__top">
              <span className="eyebrow">SCAN TO SAY HELLO</span>
              <span className="contact-card__live">
                <span className={`status-dot ${environment.phase.key}`} />
                {environment.phase.label} / {environment.season.name}
              </span>
            </div>
            <div className="contact-card__qr">
              <img src={site.contact.qr.image} alt="QR code linking to Oakar's Facebook page" />
              <span className="contact-card__corner contact-card__corner--tl" aria-hidden="true" />
              <span className="contact-card__corner contact-card__corner--tr" aria-hidden="true" />
              <span className="contact-card__corner contact-card__corner--bl" aria-hidden="true" />
              <span className="contact-card__corner contact-card__corner--br" aria-hidden="true" />
            </div>
            <div className="contact-card__details">
              <span>{site.contact.qr.caption}</span>
              <span className="contact-card__zh">扫码联系</span>
            </div>
            <div className="contact-card__signature">{site.name.signature}</div>
          </Reveal>
        </div>

        <Reveal className="contact__form-wrap" delay={0.16}>
          <div className="contact__form-heading">
            <span className="eyebrow">OR WRITE IT DOWN</span>
            <h3 data-split-lines>Every good conversation starts with a few words.</h3>
          </div>
          <ContactForm />
        </Reveal>

        <div className="contact__footer-line">
          <span>OAKAR MOE MYINT · {environment.now.getFullYear()}</span>
          <span>{site.footer.line}</span>
          <span>MADE BETWEEN LANGUAGES</span>
        </div>
      </div>
    </section>
  )
}
