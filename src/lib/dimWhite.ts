/**
 * cubing.js dims every colour by about half, except white, which it leaves
 * almost as bright as it was. Next to lit pieces a dimmed one then looks lit
 * as well, so give dimmed white a proper grey.
 */

import { buildMask, type PieceMask } from '../cube/mask'

interface Material {
  color?: { r: number; g: number; b: number; setHex(hex: number): { convertLinearToSRGB(): void } }
}
interface Cube {
  traverse(visit: (o: { isMesh?: boolean; material: Material }) => void): void
  setStickeringMask?(mask: PieceMask): void
  options?: { experimentalStickeringMask?: PieceMask }
}

const DIM = buildMask({ rest: 'dim' })
const GREY = 0x969ba6
let done = false

/** All cubes share their sticker materials, so once is enough. */
export function fixDimWhite(puzzle: unknown) {
  const cube = puzzle as Cube
  if (done || !cube.setStickeringMask) return
  const before = cube.options?.experimentalStickeringMask ?? buildMask({ rest: 'regular' })
  cube.setStickeringMask(DIM)
  cube.traverse(({ isMesh, material }) => {
    const c = isMesh ? material.color : undefined
    // Dimmed white is the only bright colour left: every other one is dark in some channel.
    if (c && Math.min(c.r, c.g, c.b) > 0.8) c.setHex(GREY).convertLinearToSRGB()
  })
  cube.setStickeringMask(before)
  done = true
}
