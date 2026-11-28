import { useEffect, useMemo, useRef, useState } from 'react'
import { robotMessages, robotTiming } from '@/config/messages'
import { robotSignal } from '@/three/robotSignal'

function randomBetween([min, max]) {
  return min + Math.random() * (max - min)
}

function shuffle(list) {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

/**
 * The robot's speech bubble.
 *
 * A message appears at a random interval, some of them are introduced by a
 * three-dot pulse and typed out character by character, all of them fade in
 * and out. The characters are written straight to the DOM node inside a
 * single rAF loop, so typing never re-renders React.
 *
 * @param {object} props
 * @param {boolean} props.active   bubble may speak (hero on screen + scene ready)
 * @param {boolean} props.reducedMotion
 */
export function RobotCompanion({ anchorRef, active, reducedMotion = false }) {
  const [phase, setPhase] = useState('idle') // idle | typing | saying
  const [message, setMessage] = useState(null)
  const textRef = useRef(null)
  const timers = useRef([])
  const bag = useRef([])
  const fadeTimer = useRef(0)

  const nextMessage = useMemo(() => {
    return () => {
      if (bag.current.length === 0) bag.current = shuffle(robotMessages)
      return bag.current.pop()
    }
  }, [])

  const clearTimers = () => {
    timers.current.forEach((id) => clearTimeout(id))
    timers.current = []
    if (fadeTimer.current) {
      cancelAnimationFrame(fadeTimer.current)
      fadeTimer.current = 0
    }
  }

  useEffect(() => {
    if (!active) {
      clearTimers()
      robotSignal.talking = false
      setPhase('idle')
      setMessage(null)
      return undefined
    }

    let cancelled = false

    const scheduleNext = (delayRange, isFirst) => {
      const id = setTimeout(() => {
        if (cancelled) return
        const next = nextMessage()
        setMessage(next)
        const wantsTyping = !reducedMotion && Math.random() < robotTiming.typingChance
        if (wantsTyping) {
          setPhase('typing')
          const typingId = setTimeout(() => {
            if (!cancelled) setPhase('saying')
          }, randomBetween(robotTiming.typing))
          timers.current.push(typingId)
        } else {
          setPhase('saying')
        }
        robotSignal.talking = true
        robotSignal.lastSpokeAt = performance.now()
        const holdRange = reducedMotion ? robotTiming.holdReduced : robotTiming.hold
        const holdId = setTimeout(() => {
          if (cancelled) return
          robotSignal.talking = false
          setPhase('idle')
          const clearId = setTimeout(() => {
            if (cancelled) return
            setMessage(null)
          }, robotTiming.fade)
          timers.current.push(clearId)
          const idleRange = reducedMotion ? robotTiming.idleDelayReduced : robotTiming.idleDelay
          scheduleNext(idleRange, false)
        }, randomBetween(holdRange))
        timers.current.push(holdId)
      }, randomBetween(delayRange))
      timers.current.push(id)
      return isFirst
    }

    scheduleNext(robotTiming.firstDelay, true)

    return () => {
      cancelled = true
      clearTimers()
      robotSignal.talking = false
    }
  }, [active, nextMessage, reducedMotion])

  // Type the message out character by character, straight into the DOM.
  useEffect(() => {
    const node = textRef.current
    if (!node) return undefined
    if (phase !== 'saying' || !message) {
      node.textContent = ''
      return undefined
    }

    const shouldReveal = !reducedMotion && Math.random() < robotTiming.revealChance
    if (!shouldReveal) {
      node.textContent = message.text
      return undefined
    }

    const characters = [...message.text]
    let index = 0
    let lastWrite = 0
    const step = (now) => {
      if (now - lastWrite > 34) {
        lastWrite = now
        index += 1
        node.textContent = characters.slice(0, index).join('')
      }
      if (index < characters.length) {
        fadeTimer.current = requestAnimationFrame(step)
      } else {
        node.textContent = message.text
        fadeTimer.current = 0
      }
    }
    node.textContent = ''
    fadeTimer.current = requestAnimationFrame(step)

    return () => {
      if (fadeTimer.current) {
        cancelAnimationFrame(fadeTimer.current)
        fadeTimer.current = 0
      }
    }
  }, [phase, message, reducedMotion])

  useEffect(() => () => clearTimers(), [])

  const visible = phase !== 'idle'

  return (
    <div
      className={`robot-note ${visible ? 'is-visible' : ''} ${phase === 'typing' ? 'is-typing' : ''}`}
      ref={anchorRef}
      aria-hidden={!visible}
      aria-live="off"
    >
      <div className="robot-note__stack">
        <div className="robot-note__bubble" key={message?.id ?? 'empty'}>
          {phase === 'typing' ? (
            <span className="robot-note__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <p className="robot-note__text" ref={textRef} />
          )}
          <span
            className="robot-note__mood"
            data-mood={message?.mood ?? 'life'}
            aria-hidden="true"
          />
        </div>
        <span className="robot-note__tail" aria-hidden="true" />
      </div>
    </div>
  )
}
