import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { site } from '@/config/site'

export function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    let completionTimer = 0
    const startedAt = performance.now()
    const duration = 1700

    const finish = () => {
      setProgress(100)
      completionTimer = window.setTimeout(onComplete, 380)
    }

    const step = (now) => {
      const elapsed = now - startedAt
      const next = Math.max(0, Math.min(100, Math.round((elapsed / duration) * 100)))
      setProgress(next)
      if (elapsed >= duration) {
        finish()
        return
      }
      frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(completionTimer)
    }
  }, [onComplete])

  return (
    <motion.div
      className="preloader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
      role="status"
      aria-live="polite"
      aria-label="Loading Oakar's world"
    >
      <div className="preloader__grid" aria-hidden="true" />
      <div className="preloader__top">
        <div className="preloader__brand">
          <span className="preloader__star">✦</span>
          <span>{site.name.display}</span>
        </div>
        <span className="preloader__edition">PORTFOLIO · 2026</span>
      </div>

      <div className="preloader__center">
        <div className="preloader__chinese" aria-hidden="true">
          译
        </div>
        <div className="preloader__title">
          <span>A WORLD IS</span>
          <span>TAKING SHAPE</span>
        </div>
        <p className="preloader__line">连接语言，沟通世界。</p>
      </div>

      <div className="preloader__bottom">
        <div className="preloader__meta">
          <span>LOADING THE ISLAND</span>
          <span>{String(progress).padStart(3, '0')}%</span>
        </div>
        <div className="preloader__track">
          <motion.span
            className="preloader__bar"
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'linear', duration: 0.08 }}
          />
        </div>
        <div className="preloader__footer">
          <span>OAKAR MOE MYINT</span>
          <span>CHINESE TRANSLATOR</span>
          <span>云海 · 岛屿 · 语言</span>
        </div>
      </div>
    </motion.div>
  )
}
