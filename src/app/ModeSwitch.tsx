import { Segmented } from '../components/Bits'
import { useMode, type Mode } from '../lib/mode'

const SAYS: Record<Mode, string> = {
  simple: 'Only what you need to learn.',
  advanced: 'All levels, settings and records.',
}

/** Simple or Advanced, for the whole app. */
export function ModeSwitch() {
  const [mode, setMode] = useMode()
  return (
    <div className="mode-switch">
      <Segmented
        label="How much the app shows"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'simple', label: 'Simple' },
          { value: 'advanced', label: 'Advanced' },
        ]}
      />
      <p className="mt-1.5 text-[0.78rem] text-ink-3">{SAYS[mode]}</p>
    </div>
  )
}

/** The same switch as one line, for the trainers: this is where people look for a setting that is not there. */
export function ModeLine() {
  const [mode, setMode] = useMode()
  const simple = mode === 'simple'
  return (
    <p className="text-[0.84rem] text-ink-3">
      {simple ? 'Simple mode. ' : 'Advanced mode. '}
      <button
        type="button"
        className="tap text-ink-2 underline underline-offset-2 hover:text-ink"
        onClick={() => setMode(simple ? 'advanced' : 'simple')}
      >
        {simple ? 'Show all settings' : 'Show less'}
      </button>
    </p>
  )
}

/** For lessons that name a setting of the advanced trainer. Somebody who uses Simple would look for it and not find it. */
export function NeedsAdvanced() {
  const [mode, setMode] = useMode()
  if (mode === 'advanced') return null
  return (
    <p className="rounded-lg bg-white px-4 py-3 text-[0.95rem] text-ink-2">
      The next tips use settings that only the Advanced trainer has. You use Simple now.{' '}
      <button type="button" className="tap text-st-blue underline underline-offset-3" onClick={() => setMode('advanced')}>
        Switch to Advanced
      </button>
    </p>
  )
}
