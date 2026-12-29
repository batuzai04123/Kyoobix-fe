import type { ReactNode } from 'react'
import { ALL_SIX, ARROWS, TO_ARROW, type BadPattern } from '../content/badEdges'
import { EdgeCube } from './EdgeCube'

/** Every row has the same height, so that the lines meet the middle of each one. The sizes are in index.css (.edge-map). */
const ROW = 'beside:h-(--row)'
const CUBE = 'h-(--cube) aspect-[54/62] shrink-0'

const Title = ({ children }: { children: ReactNode }) => (
  <p className="mb-1.5 text-center text-[0.92rem] font-semibold print:text-[10pt]">{children}</p>
)
const Turns = ({ children }: { children: string }) => (
  <span className="font-mono text-[1.02rem] font-semibold whitespace-nowrap print:text-[11.5pt]">{children}</span>
)
const Small = ({ children }: { children: ReactNode }) => (
  <span className="block text-[0.8rem] leading-tight text-ink-3 print:text-[8pt]">{children}</span>
)
const Picture = ({ of }: { of: BadPattern }) => <EdgeCube bad={of.bad} label={of.look} className={CUBE} />

const HEAD = 'M0 0L-8 -5V5Z'
/** Between two steps on a phone, where they are below each other. */
const Down = () => (
  <svg viewBox="0 0 16 26" className="mx-auto my-1.5 h-7 beside:hidden" aria-hidden="true">
    <path d="M8 0V18" stroke="currentColor" strokeWidth="2" />
    <path d={HEAD} transform="translate(8 26) rotate(90)" fill="currentColor" />
  </svg>
)

/** All patterns of bad edges, with lines to the arrow that solves them. */
export function BadEdgesMap() {
  return (
    <div className="edge-map mx-auto w-full max-w-[22rem] text-ink print:max-w-[172mm] beside:grid beside:max-w-[50rem] beside:grid-cols-[auto_2.4rem_minmax(0,1fr)_3.2rem_auto]">
      <div>
        <Title>All six are bad</Title>
        <div className={`relative flex items-center justify-center gap-3 ${ROW}`}>
          <Picture of={ALL_SIX} />
          {/* Below the row, so that the cube stays at the height of the line. */}
          <span className="beside:absolute beside:top-full">
            <Turns>{ALL_SIX.setup}</Turns>
          </span>
        </div>
      </div>
      <Down />
      <div className="hidden beside:block">
        <Title>&nbsp;</Title>
        <div className={`flex items-center ${ROW}`}>
          <svg viewBox="0 0 32 12" className="w-full" aria-hidden="true">
            <path d="M3 6H22" stroke="currentColor" strokeWidth="2" />
            <path d={HEAD} transform="translate(29 6)" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div>
        <Title>Make an arrow</Title>
        <ul className="flex flex-col gap-2 beside:gap-0">
          {TO_ARROW.map(({ setup, cases }) => (
            <li key={setup} className={`beside:py-1 ${ROW}`}>
              <span className="flex h-full items-center gap-1 rounded-lg border border-line bg-paper py-1.5 pr-3 pl-2 beside:gap-1.5 beside:py-0 beside:pr-4 beside:pl-3 print:bg-white">
                {cases.map((c) => (
                  <Picture key={c.look} of={c} />
                ))}
                <span className="ml-auto pl-1">
                  <Turns>{setup}</Turns>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Down />
      <div className="hidden beside:flex beside:flex-col">
        <Title>&nbsp;</Title>
        <div className="relative grow">
          <svg viewBox="0 0 48 400" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
            <path
              d="M4 50H22V350H4M4 150H22M4 250H22M22 200H40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg viewBox="-10 -6 11 12" className="absolute top-1/2 right-1 h-3 -translate-y-1/2" aria-hidden="true">
            <path d={HEAD} fill="currentColor" />
          </svg>
        </div>
      </div>
      <div className="beside:flex beside:flex-col">
        <Title>Solve the arrow</Title>
        <ul className="flex grow justify-center gap-3 beside:flex-col beside:gap-5">
          {ARROWS.map((a) => (
            <li key={a.alg} className="flex flex-col items-center text-center">
              <Picture of={a} />
              <Turns>{a.alg}</Turns>
              <Small>{a.name}</Small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
