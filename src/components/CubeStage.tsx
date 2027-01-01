import { useState, type ReactNode } from 'react'
import { useTouch } from '../lib/useTouch'
import type { Travel } from '../cube/insight'
import type { PieceMask } from '../cube/mask'
import { widened } from '../cube/swipe'
import { useSimple } from '../lib/mode'
import { useStored } from '../lib/storage'
import { Segmented } from './Bits'
import { CubeView, type CameraSide } from './CubeView'

export interface ViewPrefs {
  side: CameraSide
  hints: boolean
}

const DEFAULT_VIEW: Record<CameraSide, ViewPrefs> = {
  left: { side: 'left', hints: true },
  right: { side: 'right', hints: true },
}

/** First Block pages look from the left by default, everything later from the right. */
export function useViewPrefs(home: CameraSide = 'left') {
  return useStored<ViewPrefs>(home === 'left' ? 'view' : 'view-right', DEFAULT_VIEW[home])
}

export interface CubeStageProps {
  scramble: string
  moves: readonly string[]
  mask: PieceMask
  /** Force a camera side instead of the reader's saved choice. */
  side?: CameraSide
  /** Which side is the natural one for this step. */
  home?: CameraSide
  speed?: number
  /** Milliseconds per quarter turn while a sequence plays. */
  pace?: number
  /** Arrows for pieces that are about to move. */
  arrows?: readonly Travel[]
  /** Switch to this mask at once, without a fade. */
  sudden?: boolean
  /** Lets a finger turn the layers. */
  onTurn?: (move: string) => void
  /** Wide turns such as r are useful here. */
  wide?: boolean
  label?: string
  /** Extra controls shown in the stage's toolbar. */
  tools?: ReactNode
  className?: string
}

/** The navy mat with a cube on it and the controls for looking at it. */
export function CubeStage({ scramble, moves, mask, side, home = 'left', speed, pace, arrows, sudden, onTurn, wide = false, label, tools, className = '' }: CubeStageProps) {
  const simple = useSimple()
  const [chosen, setView] = useViewPrefs(home)
  const view = simple ? DEFAULT_VIEW[home] : chosen
  const shownSide = side ?? view.side
  const touch = useTouch()
  const [two, setTwo] = useState(false)
  return (
    <div className={`stage mat flex flex-col overflow-hidden rounded-xl ${className}`}>
      <div className="relative min-h-0 flex-1">
        <CubeView
          scramble={scramble}
          moves={moves}
          mask={mask}
          side={shownSide}
          hints={view.hints}
          speed={speed}
          pace={pace}
          arrows={arrows}
          sudden={sudden}
          onTurn={onTurn && ((move) => onTurn(wide && two ? widened(move) : move))}
          label={label}
          className="absolute inset-0"
        />
        {onTurn && wide && (
          <button
            type="button"
            aria-pressed={two}
            onClick={() => setTwo(!two)}
            className={`absolute top-2 right-2 hidden min-h-11 rounded-[7px] border-[1.5px] px-3 text-[0.84rem] font-semibold touch:block ${
              two ? 'border-st-yellow bg-st-yellow text-ink' : 'border-mat-line bg-mat text-mat-ink-2'
            }`}
          >
            Two layers
          </button>
        )}
      </div>
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-mat-line px-3 py-2 touch:flex-nowrap touch:justify-between touch:py-1.5 ${simple && !tools ? 'touch:hidden' : ''}`}>
        {!simple && side === undefined && (
          <Segmented
            label="Camera side"
            value={view.side}
            onChange={(s) => setView({ ...view, side: s })}
            options={[
              { value: 'left', label: touch ? 'Left' : 'From the left' },
              { value: 'right', label: touch ? 'Right' : 'From the right' },
            ]}
          />
        )}
        {!simple && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-mat-ink-2 touch:min-h-11">
            <input
              type="checkbox"
              className="size-4 accent-st-yellow"
              checked={view.hints}
              onChange={(e) => setView({ ...view, hints: e.target.checked })}
            />
            {touch ? 'Hidden faces' : 'Show hidden faces'}
          </label>
        )}
        {tools}
        <span className="ml-auto text-[0.78rem] text-mat-ink-2 touch:hidden">Drag the cube to look around</span>
      </div>
    </div>
  )
}
