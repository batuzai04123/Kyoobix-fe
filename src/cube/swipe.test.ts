import { describe, expect, it } from 'vitest'
import type { Vec } from './arrows'
import { stickerAt, swipeMove, widened, type Point, type Project } from './swipe'

/** A camera like the one in the app: some way up, and to the left or right of the front. */
function camera(latitude: number, longitude: number): Project {
  const [la, lo] = [latitude, longitude].map((d) => (d * Math.PI) / 180)
  return ([x, y, z]) => {
    const [x1, z1] = [x * Math.cos(lo) - z * Math.sin(lo), x * Math.sin(lo) + z * Math.cos(lo)]
    const [y2, z2] = [y * Math.cos(la) - z1 * Math.sin(la), y * Math.sin(la) + z1 * Math.cos(la)]
    const near = 6 / (12 - z2)
    return [x1 * near, y2 * near]
  }
}

function swipe(project: Project, at: Vec, to: Vec) {
  const [a, b] = [project(at), project(to)]
  const sticker = stickerAt(project, a)
  return sticker && swipeMove(project, sticker, [b[0] - a[0], b[1] - a[1]] as Point)
}

describe('swiping a layer', () => {
  const left = camera(28, -34)
  const right = camera(28, 34)

  it('turns the layer under the finger, the way the finger goes', () => {
    for (const view of [left, right]) {
      expect(swipe(view, [1, 0, 1.5], [1, 1, 1.5])).toBe('R')
      expect(swipe(view, [1, 0, 1.5], [1, -1, 1.5])).toBe("R'")
      expect(swipe(view, [-1, 0, 1.5], [-1, -1, 1.5])).toBe('L')
      expect(swipe(view, [0, 0, 1.5], [0, -1, 1.5])).toBe('M')
      expect(swipe(view, [0, 0, 1.5], [0, 1, 1.5])).toBe("M'")
      expect(swipe(view, [0, 1, 1.5], [-1, 1, 1.5])).toBe('U')
      expect(swipe(view, [0, -1, 1.5], [1, -1, 1.5])).toBe('D')
      expect(swipe(view, [0, 0, 1.5], [1, 0, 1.5])).toBe('E')
    }
  })

  it('works on the top face too', () => {
    for (const view of [left, right]) {
      expect(swipe(view, [1, 1.5, 0], [1, 1.5, -1])).toBe('R')
      expect(swipe(view, [0, 1.5, 0], [0, 1.5, 1])).toBe('M')
      expect(swipe(view, [0, 1.5, 1], [1, 1.5, 1])).toBe('F')
      expect(swipe(view, [0, 1.5, -1], [-1, 1.5, -1])).toBe('B')
      expect(swipe(view, [0, 1.5, 0], [1, 1.5, 0])).toBe('S')
    }
  })

  it('works on the side that the camera shows', () => {
    expect(swipe(left, [-1.5, 0, 1], [-1.5, 1, 1])).toBe('F')
    expect(swipe(left, [-1.5, 1, 0], [-1.5, 1, -1])).toBe('U')
    expect(swipe(right, [1.5, 0, 1], [1.5, -1, 1])).toBe('F')
    expect(swipe(right, [1.5, 1, 0], [1.5, 1, 1])).toBe('U')
  })

  it('finds nothing beside the cube, and never a sticker on a hidden face', () => {
    expect(stickerAt(left, [3, 3])).toBeNull()
    expect(stickerAt(left, left([1.5, 0, 0]))?.axis).not.toBe(0)
  })

  it('makes a wide turn of an outer layer only', () => {
    expect(["R'", 'L', 'M'].map(widened)).toEqual(["r'", 'l', 'M'])
  })
})
