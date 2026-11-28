import { SECTION_IDS } from '@/hooks/useActiveSection'
import { site } from '@/config/site'

const labels = Object.fromEntries(site.nav.map((item) => [item.href.replace('#', ''), item.label]))

/**
 * A quiet vertical rail that shows where the visitor is. Desktop only — the
 * phone navigation already carries the same information in the menu.
 */
export function SectionRail({ active, onNavigate }) {
  return (
    <nav className="section-rail" aria-label="Section shortcuts">
      <span className="section-rail__line" aria-hidden="true" />
      {SECTION_IDS.map((id) => {
        const current = active === id
        return (
          <button
            key={id}
            type="button"
            className={`section-rail__item ${current ? 'is-active' : ''}`}
            onClick={() => onNavigate?.(`#${id}`)}
            aria-label={`Go to ${labels[id] ?? id}`}
            aria-current={current ? 'true' : undefined}
          >
            <span className="section-rail__label">{labels[id] ?? id}</span>
            <span className="section-rail__dot" aria-hidden="true" />
          </button>
        )
      })}
    </nav>
  )
}