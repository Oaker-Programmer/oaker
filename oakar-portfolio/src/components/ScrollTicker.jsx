import { tickerPhrases, tickerPhrasesTwo } from '@/config/ticker'

/**
 * A slim phrase band between sections. The track drifts horizontally with the
 * scroll position (GSAP scrub), in opposite directions for the two variants,
 * which gives the page a sense of depth without a single extra frame of work
 * on the main thread.
 */
export function ScrollTicker({ variant = 'lime', direction = 1 }) {
  const phrases = variant === 'ghost' ? tickerPhrasesTwo : tickerPhrases

  return (
    <div className={`ticker ticker--${variant}`} aria-hidden="true">
      <div className="ticker__track" data-ticker={direction}>
        {[0, 1].map((copy) => (
          <div className="ticker__set" key={copy}>
            {phrases.map((phrase, index) => (
              <span className="ticker__item" key={`${copy}-${index}`}>
                <span className="ticker__word">{phrase}</span>
                <span className="ticker__spark">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <span className="ticker__edge ticker__edge--left" />
      <span className="ticker__edge ticker__edge--right" />
    </div>
  )
}