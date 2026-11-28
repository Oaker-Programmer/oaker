import { motion } from 'framer-motion'

export function Reveal({ children, delay = 0, y = 28, className = '', once = true, amount = 0.2 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.9, delay, ease: [0.19, 1, 0.22, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function RevealText({ children, className = '', delay = 0 }) {
  return (
    <motion.span
      className={`reveal-text ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.span
        variants={{
          hidden: { y: '110%' },
          visible: { y: '0%', transition: { duration: 1, delay, ease: [0.19, 1, 0.22, 1] } },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  )
}

export function SectionKicker({ index, english, chinese }) {
  return (
    <div className="section-kicker">
      <span className="section-kicker__index">{index}</span>
      <span className="section-kicker__line" />
      <span className="section-kicker__english">{english}</span>
      <span className="section-kicker__chinese">{chinese}</span>
    </div>
  )
}
