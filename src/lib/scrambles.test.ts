import { describe, expect, it } from 'vitest'
import { KEPT, parseShelf, withChange, withNew, type Shelf } from './scrambles'

const entry = (n: number) => ({ id: `s${n}`, scramble: `R U${n % 2 ? '' : '2'}`, kind: '7', at: '2026-12-26T00:00:00Z' })
const fill = (n: number) => {
  let shelf: Shelf = { list: [], current: null }
  for (let i = 1; i <= n; i++) shelf = withNew(shelf, entry(i))
  return shelf
}

describe('saved scrambles', () => {
  it('keeps the last hundred and drops the oldest', () => {
    const shelf = fill(KEPT + 5)
    expect(KEPT).toBe(100)
    expect(shelf.list).toHaveLength(100)
    expect(shelf.list[0].id).toBe('s105')
    expect(shelf.list.at(-1)?.id).toBe('s6')
    expect(shelf.current).toBe('s105')
  })

  it('survives being saved and read back', () => {
    const shelf = withChange(fill(3), 's2', { result: 'Solved in 7' })
    const back = parseShelf(JSON.stringify(shelf))
    expect(back).toEqual(shelf)
    expect(back.list.map((s) => s.result)).toEqual([undefined, 'Solved in 7', undefined])
  })

  it('starts empty when nothing usable is stored', () => {
    for (const raw of [null, '', '{', '[]', '{"list":3}', '{"list":[null,{"id":1}]}']) expect(parseShelf(raw).list).toEqual([])
  })
})
