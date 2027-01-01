import type { Section } from './curriculum'

/** The number of a step in its own colour. Steps without a number get only the colour. */
export function StepBadge({ section, className }: { section: Section; className: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center font-bold text-white ${className}`}
      style={{ background: section.color, color: section.key === 'cmll' ? 'var(--color-ink)' : undefined }}
    >
      {section.step ?? ''}
    </span>
  )
}
