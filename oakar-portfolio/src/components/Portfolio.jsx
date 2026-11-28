import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { projects } from '@/config/projects'
import BorderGlow from './ui/BorderGlow'
import { Reveal, RevealText, SectionKicker } from './ui/Reveal'

function ProjectModal({ project, onClose, onContact }) {
  useEffect(() => {
    if (!project) return undefined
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
  }, [project, onClose])

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="project-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          onClick={onClose}
        >
          <motion.div
            className="project-modal__panel"
            initial={{ y: 50, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <button className="project-modal__close" onClick={onClose} aria-label="Close project">
              <X size={20} />
            </button>
            <div className="project-modal__visual">
              <img src={project.image} alt="" />
              <span className="project-modal__visual-label">{project.category}</span>
            </div>
            <div className="project-modal__body">
              <div className="project-modal__meta">
                <span>{project.year}</span>
                <span>{project.titleZh}</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.longDescription}</p>
              <div className="project-modal__tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <button
                className="button button--lime"
                onClick={() => {
                  onClose()
                  onContact()
                }}
              >
                <span>Start a similar project</span>
                <span className="button__icon">
                  <ArrowUpRight size={16} />
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function ProjectCard({ project, index, onSelect }) {
  return (
    <article className={`project-card project-card--${index + 1}`} data-scroll-card>
      <BorderGlow
        className="project-card__frame"
        glowColor="74 100 60"
        backgroundColor="#0d1410"
        borderRadius={20}
        glowRadius={26}
        glowIntensity={1}
        coneSpread={24}
        colors={['#d8ff3e', '#8fd0c9', '#c7a6d8']}
      >
        <button className="project-card__visual" onClick={() => onSelect(project)} aria-label={`View ${project.title}`}>
          <span className="project-card__media">
            <img src={project.image} alt="" loading="lazy" />
          </span>
          <span className="project-card__shade" />
          <span className="project-card__view">
            View project
            <span>
              <ArrowUpRight size={16} strokeWidth={1.6} />
            </span>
          </span>
          <span className="project-card__index">0{index + 1}</span>
          <span className="project-card__category">{project.category}</span>
        </button>
      </BorderGlow>
      <div className="project-card__meta">
        <div>
          <h3>{project.title}</h3>
          <span>{project.titleZh}</span>
        </div>
        <span className="project-card__year">{project.year}</span>
      </div>
      <p>{project.description}</p>
    </article>
  )
}

export function Portfolio({ onNavigate }) {
  const [selected, setSelected] = useState(null)
  const close = () => setSelected(null)
  const contact = () => onNavigate?.('#contact')

  return (
    <section className="section portfolio" id="portfolio">
      <div className="portfolio__aura" aria-hidden="true" />
      <div className="shell">
        <SectionKicker index="03" english="SELECTED WORK" chinese="精选作品" />
        <div className="section-heading-row">
          <h2 className="display-heading section-heading">
            <RevealText>Stories,</RevealText>
            <RevealText delay={0.08}>
              <em>carried across.</em>
            </RevealText>
          </h2>
          <Reveal className="section-heading-side" delay={0.2}>
            <p>
              A growing collection of language studies, editorial ideas and cultural explorations. Each
              piece begins with a question: what does this really mean?
            </p>
            <span className="section-heading-side__mark">
              <ArrowUpRight size={14} /> {projects.length} SELECTED FRAGMENTS
            </span>
          </Reveal>
        </div>

        <div className="projects__grid">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} onSelect={setSelected} />
          ))}
        </div>

        <Reveal className="portfolio__footer" delay={0.15}>
          <span>
            <span className="portfolio__footer-zh">未完待续</span>
            The archive is still unfolding.
          </span>
          <button className="link-arrow" onClick={contact}>
            Work with me
            <span>
              <ArrowUpRight size={16} />
            </span>
          </button>
        </Reveal>
      </div>

      <ProjectModal project={selected} onClose={close} onContact={contact} />
    </section>
  )
}
