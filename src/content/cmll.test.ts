import { beforeAll, describe, expect, it } from 'vitest'
import { cmllSignature, cornerStickers, cornersSolved, topCorners, type TopCorners } from '../cube/cmll'
import { invertAlg, parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import { readProgress } from '../cube/whole'
import {
  CMLL_CASES,
  CMLL_GROUPS,
  PLACE_ALGS,
  RECOGNITION,
  TWIST_ALGS,
  algFor,
  caseCorners,
  caseSetup,
  nameLinks,
  randomView,
  readRelations,
  recognise,
} from './cmll'

let puzzle: Puzzle
beforeAll(async () => {
  puzzle = await loadPuzzle()
})

const sig = (c: TopCorners) => cmllSignature(c, puzzle.codeMove('U'))
const yellows = (c: TopCorners) => {
  const s = cornerStickers(c)
  return Object.fromEntries(Object.keys(s).map((p) => [p, Object.entries(s[p]).find(([, col]) => col === 'yellow')![0]]))
}
const onTop = (c: TopCorners) => Object.values(yellows(c)).filter((f) => f === 'U').length

describe('the 42 cases', () => {
  it('are exactly the cases that exist', () => {
    const all = new Set<string>()
    const perms = (left: number[]): number[][] =>
      left.length ? left.flatMap((x) => perms(left.filter((y) => y !== x)).map((r) => [x, ...r])) : [[]]
    for (const p of perms([0, 1, 2, 3]))
      for (let o = 0; o < 27; o++) {
        const t = [o % 3, Math.floor(o / 3) % 3, Math.floor(o / 9)]
        t.push((6 - t[0] - t[1] - t[2]) % 3)
        all.add(sig(p.map((x, i) => x * 3 + t[i]) as TopCorners))
      }
    expect(all.size).toBe(43)
    const ours = new Set(CMLL_CASES.map((c) => sig(caseCorners(puzzle, c.algs[0]))))
    expect(ours.size).toBe(42)
    expect([...all].filter((s) => !ours.has(s))).toEqual([sig([0, 3, 6, 9])])
    expect(new Set(CMLL_CASES.map((c) => c.id)).size).toBe(42)
  })

  it('every algorithm solves its case and leaves both blocks standing', () => {
    for (const c of CMLL_CASES) {
      const setup = caseSetup(c.algs[0])
      expect(readProgress(puzzle.cube(setup), puzzle.frames), c.id).toMatchObject({ fb: true, sb: true, corners: false })
      for (const alg of c.algs) {
        const p = readProgress(puzzle.cube(setup, parseAlg(alg)), puzzle.frames)
        expect(p, `${c.id}: ${alg}`).toMatchObject({ fb: true, sb: true, corners: true })
      }
    }
  })

  it('are recognised and solved from any angle', () => {
    for (const c of CMLL_CASES) {
      const view = randomView(c)
      const corners = topCorners(puzzle.cube(view))!
      expect(recognise(puzzle, corners)?.id).toBe(c.id)
      for (const alg of c.algs) {
        const moves = algFor(puzzle, corners, alg)
        expect(moves, `${c.id}: ${alg}`).not.toBeNull()
        expect(cornersSolved(topCorners(puzzle.cube(view, moves!))!)).toBe(true)
      }
    }
    expect(recognise(puzzle, [0, 3, 6, 9])).toBeNull()
  })

  it('groups look the way they are described', () => {
    const count = { s: 1, as: 1, l: 2, u: 2, t: 2, pi: 0, h: 0, o: 4 }
    for (const c of CMLL_CASES) expect(onTop(caseCorners(puzzle, c.algs[0])), c.id).toBe(count[c.group])
    // Same twist pattern within a group, whichever way the top is turned.
    const twist = (c: TopCorners) => {
      const at = [0, 1, 2, 3].map((place) => c.find((code) => Math.floor(code / 3) === place)! % 3)
      return [0, 1, 2, 3].map((r) => [...at.slice(r), ...at.slice(0, r)].join('')).sort()[0]
    }
    for (const g of CMLL_GROUPS) {
      const twists = CMLL_CASES.filter((c) => c.group === g.id).map((c) => twist(caseCorners(puzzle, c.algs[0])))
      expect(new Set(twists).size, g.name).toBe(1)
    }
    expect(CMLL_GROUPS.reduce((n, g) => n + g.outOf27, 0)).toBe(27)

    // The angle each case is drawn at is the one its group describes.
    const held: Record<string, string> = {
      s: 'ULF:L UFR:U URB:R UBL:B',
      as: 'ULF:U UFR:R URB:B UBL:L',
      l: 'ULF:L UFR:U URB:B UBL:U',
      u: 'ULF:U UFR:U URB:B UBL:B',
      t: 'ULF:U UFR:U URB:R UBL:L',
      pi: 'ULF:L UFR:F URB:B UBL:L',
      h: 'ULF:F UFR:F URB:B UBL:B',
      o: 'ULF:U UFR:U URB:U UBL:U',
    }
    for (const c of CMLL_CASES) {
      const y = yellows(caseCorners(puzzle, c.algs[0]))
      expect(['ULF', 'UFR', 'URB', 'UBL'].map((p) => `${p}:${y[p]}`).join(' '), c.id).toBe(held[c.group])
    }
  })

  it('the lines on the sheet show what the names say', () => {
    const [bl, br, fl, fr] = ['UBL', 'URB', 'ULF', 'UFR']
    const LINES: Record<string, string[]> = {
      'Left bar': [bl + fl], 'Right bar': [br + fr], Column: [br + fr], Columns: [bl + fl, br + fr],
      'Upper row': [bl + br], 'Top row': [bl + br], 'Bottom row': [fl + fr], Row: [fl + fr], Rows: [bl + br, fl + fr],
      'Up slash': [br + fl], 'Down slash': [bl + fr], X: [bl + fr, br + fl],
    }
    for (const c of CMLL_CASES.filter((x) => x.group !== 'l' && x.group !== 'o')) {
      const lines = nameLinks(c.group, caseCorners(puzzle, c.algs[0])).map(([a, b]) => a[0] + b[0])
      expect(lines, c.id).toEqual(LINES[c.name])
    }
    for (const g of CMLL_GROUPS) {
      const names = CMLL_CASES.filter((c) => c.group === g.id).map((c) => c.name)
      expect(new Set(names).size, g.name).toBe(names.length)
    }
  })

  it('the arrows on the sheet join the two corners that must change places', () => {
    const PLACES = ['UFR', 'URB', 'UBL', 'ULF']
    for (const c of CMLL_CASES.filter((x) => x.group === 'o')) {
      const corners = caseCorners(puzzle, c.algs[0])
      const [[[a], [b]]] = nameLinks('o', corners)
      const solved = sig([0, 3, 6, 9])
      expect(sig(corners), c.id).not.toBe(solved)
      const place = (code: number) => PLACES[Math.floor(code / 3)]
      const [i, j] = [a, b].map((p) => corners.findIndex((code) => place(code) === p))
      const swapped = [...corners] as TopCorners
      ;[swapped[i], swapped[j]] = [corners[j], corners[i]]
      expect(sig(swapped), c.id).toBe(solved)
    }
  })

  it('three stickers on the top, front and right are enough to name every case', () => {
    for (const g of CMLL_GROUPS) {
      for (const [, face] of RECOGNITION[g.id]) expect(['U', 'F', 'R']).toContain(face)
      const cases = CMLL_CASES.filter((c) => c.group === g.id)
      const answers = cases.map((c) => readRelations(g.id, caseCorners(puzzle, c.algs[0])).join())
      expect(new Set(answers).size, g.name).toBe(cases.length)
    }
  })
})

describe('two-look sequences', () => {
  it('seven of them turn every corner yellow side up, one per group', () => {
    expect(new Set(TWIST_ALGS.map((t) => t.group)).size).toBe(7)
    for (const t of TWIST_ALGS) {
      for (const c of CMLL_CASES.filter((x) => x.group === t.group)) {
        const twisted = ['', 'U', 'U2', "U'"].some((turn) => {
          const cube = puzzle.cube([...caseSetup(c.algs[0]), turn].filter(Boolean), parseAlg(t.alg))
          const p = readProgress(cube, puzzle.frames)
          return p.fb && p.sb && onTop(topCorners(cube)!) === 4
        })
        expect(twisted, `${t.alg} on ${c.id}`).toBe(true)
      }
    }
  })

  it('are held as described', () => {
    const held = TWIST_ALGS.map((t) => {
      const y = yellows(caseCorners(puzzle, t.alg))
      return `${t.group} ${['ULF', 'UFR', 'URB', 'UBL'].map((p) => y[p]).join('')}`
    })
    expect(held).toEqual(['s UFRB', 'as FRUL', 'l FURU', 'u FFUU', 't FUUB', 'pi LFBL', 'h LRRL'])
  })

  it('two of them place the corners, from the angle described', () => {
    const matching = (setup: string[]) => {
      const s = cornerStickers(topCorners(puzzle.cube(setup))!)
      const pairs = { F: ['ULF', 'UFR'], R: ['UFR', 'URB'], B: ['URB', 'UBL'], L: ['UBL', 'ULF'] } as const
      return (Object.keys(pairs) as (keyof typeof pairs)[]).filter((f) => s[pairs[f][0]][f] === s[pairs[f][1]][f])
    }
    expect(matching(invertAlg(parseAlg(PLACE_ALGS[0].alg)))).toEqual(['L'])
    expect(matching(invertAlg(parseAlg(PLACE_ALGS[1].alg)))).toEqual([])
    for (const a of PLACE_ALGS) {
      const cube = puzzle.cube(caseSetup(a.alg), parseAlg(a.alg))
      expect(readProgress(cube, puzzle.frames)).toMatchObject({ fb: true, sb: true, corners: true })
    }
  })
})
