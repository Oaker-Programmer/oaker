import { motion } from 'framer-motion'
import { ArrowUpRight, Languages, PenLine, Quote } from 'lucide-react'
import { site } from '@/config/site'
import { Reveal, RevealText, SectionKicker } from './ui/Reveal'

function OrbitStamp() {
  return (
    <div className="orbit-stamp" aria-hidden="true">
      <svg viewBox="0 0 140 140">
        <defs>
          <path id="orbitPath" d="M70,70 m-51,0 a51,51 0 1,1 102,0 a51,51 0 1,1 -102,0" />
        </defs>
        <text>
          <textPath href="#orbitPath" startOffset="0%">
            CHINESE TRANSLATOR · OAKAR · 连接语言 ·
          </textPath>
        </text>
      </svg>
      <span className="orbit-stamp__center">✦</span>
    </div>
  )
}

export function About() {
  return (
    <section className="section about" id="about">
      <div className="about__aura" aria-hidden="true" />
      <div className="about__ghost-copy" aria-hidden="true">
        浩辰
      </div>
      <div className="shell">
        <SectionKicker index="01" english="ABOUT ME" chinese="关于我" />

        <div className="about__heading">
          <h2 className="display-heading">
            <RevealText>Hello, I&apos;m </RevealText>
            <RevealText delay={0.08}>
              <em>Oakar.</em>
            </RevealText>
          </h2>
          <Reveal className="about__heading-aside" delay={0.22}>
            <span className="about__chinese-name">{site.name.chinese}</span>
            <span>{site.name.chineseRoman}</span>
            <span className="about__role-label">{site.role} / 中文译者</span>
          </Reveal>
        </div>

        <div className="about__grid">
          <Reveal className="portrait-column" amount={0.15}>
            <figure className="portrait-card">
              <div className="portrait-card__image-wrap">
                <span className="portrait-card__media">
                  <img src={site.about.portrait} alt={site.about.portraitAlt} />
                </span>
                <span className="portrait-card__wash" aria-hidden="true" />
              </div>
              <figcaption className="portrait-card__caption">
                <span className="portrait-card__caption-index">PORTRAIT / 01</span>
                <span>{site.name.full}</span>
              </figcaption>
              <span className="portrait-card__corner" aria-hidden="true" />
            </figure>
            <OrbitStamp />
            <span className="portrait-column__note">A quiet observer of words.</span>
          </Reveal>

          <div className="about__content">
            <Reveal delay={0.1}>
              <p className="about__intro" data-split-lines>{site.about.intro}</p>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="about__body" data-split-lines>{site.about.body}</p>
            </Reveal>

            <Reveal delay={0.26}>
              <blockquote className="about__quote">
                <Quote size={20} strokeWidth={1.3} />
                <p>{site.about.quote}</p>
                <span className="about__quote-zh">{site.about.quoteZh}</span>
              </blockquote>
            </Reveal>

            <Reveal delay={0.34} className="languages">
              <div className="languages__header">
                <span className="eyebrow">
                  <Languages size={14} strokeWidth={1.6} /> {site.about.languagesLabel}
                </span>
                <span className="languages__hint">THREE WORLDS, ONE CONVERSATION</span>
              </div>
              <div className="languages__list">
                {site.about.languages.map((language, index) => (
                  <motion.div
                    className="language-row"
                    key={language.code}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.8 }}
                    transition={{ delay: 0.08 * index, duration: 0.6 }}
                  >
                    <span className="language-row__code">{language.code}</span>
                    <span className="language-row__name">
                      {language.name}
                      <span>{language.native}</span>
                    </span>
                    <span className={`language-row__level ${language.editable ? 'is-editable' : ''}`}>
                      {language.level}
                    </span>
                    <span className="language-row__line" aria-hidden="true">
                      <span />
                    </span>
                  </motion.div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>

        <div className="about__notes">
          {[
            {
              icon: <Languages size={18} strokeWidth={1.5} />,
              label: 'Working languages',
              value: 'Burmese · 中文 · English',
            },
            {
              icon: <PenLine size={18} strokeWidth={1.5} />,
              label: 'The work',
              value: 'Translation, subtitles & conversation',
            },
            {
              icon: <ArrowUpRight size={18} strokeWidth={1.5} />,
              label: 'The belief',
              value: 'Meaning first. Tone always.',
            },
          ].map((note, index) => (
            <Reveal key={note.label} className="about-note" delay={index * 0.08}>
              <span className="about-note__icon">{note.icon}</span>
              <span className="about-note__label">{note.label}</span>
              <span className="about-note__value">{note.value}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
