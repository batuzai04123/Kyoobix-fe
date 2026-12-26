import { useState } from 'react'
import { readAlg } from '../cube/readAlg'

/** Paste a scramble of your own. */
export function ScrambleInput({ onUse }: { onUse: (moves: string[]) => void }) {
  const [text, setText] = useState('')
  const { moves, problem } = readAlg(text)
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (problem || moves.length === 0) return
        onUse(moves)
        setText('')
      }}
    >
      <label className="min-w-0 grow basis-64 text-[0.86rem] font-semibold">
        Or enter your own scramble
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="R2 U' F2 ..."
          className="mt-1.5 block w-full rounded-md border-[1.5px] border-line bg-white px-3 py-2 font-mono text-[0.92rem] font-normal"
        />
      </label>
      <button type="submit" className="btn btn-quiet" disabled={problem !== null || moves.length === 0}>
        Use this scramble
      </button>
      {problem && <p className="w-full text-[0.84rem] text-ink-2">The app cannot read "{problem}". Write the moves like this: R U2 F'.</p>}
    </form>
  )
}
