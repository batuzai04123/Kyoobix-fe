import type { EdgePlace } from '../content/badEdges'
import { IsoCube } from './IsoCube'

/**
 * The cube as the reader holds it, with the bad edges in colour. The edge at
 * the bottom-back cannot be seen, and the others are always enough to know a case.
 */
export function EdgeCube({ bad, label, className }: { bad: readonly EdgePlace[]; label: string; className?: string }) {
  const places: readonly string[] = bad
  return <IsoCube color={({ piece }) => (places.includes(piece) ? 'var(--color-bad)' : null)} label={label} className={className} />
}
