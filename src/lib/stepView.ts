import type { SolveStep } from '../cube/coach'
import { ALL_CENTERS, FB_NAMES, STEP_MASKS, buildMask, type PieceMask } from '../cube/mask'

/** Which pieces to light up, and which side to look from, during each step. */
export const STEP_VIEW: Record<SolveStep, { mask: PieceMask; side: 'left' | 'right'; color: string }> = {
  fb: {
    mask: buildMask({ bright: FB_NAMES, dim: ALL_CENTERS.filter((c) => c !== 'L'), rest: 'ignored' }),
    side: 'left',
    color: 'var(--color-st-red)',
  },
  sb: { mask: STEP_MASKS.sb, side: 'right', color: 'var(--color-st-orange)' },
  cmll: { mask: STEP_MASKS.cmll, side: 'right', color: 'var(--color-st-yellow)' },
  lse: { mask: STEP_MASKS.lse, side: 'right', color: 'var(--color-st-green)' },
}
