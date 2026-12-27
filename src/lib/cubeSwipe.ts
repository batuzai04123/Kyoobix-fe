import type { Vec } from '../cube/arrows'
import { stickerAt, swipeMove, type Point, type Project, type Sticker } from '../cube/swipe'

/** How far a finger goes, in pixels, before its direction is clear. */
const FAR_ENOUGH = 14

interface Matrix {
  elements: ArrayLike<number>
}
export interface Camera {
  projectionMatrix: Matrix
  matrixWorldInverse: Matrix
}

const times = ({ elements: e }: Matrix, [x, y, z, w]: number[]) =>
  [0, 1, 2, 3].map((r) => e[r] * x + e[r + 4] * y + e[r + 8] * z + e[r + 12] * w)

/**
 * Swipes that begin on the cube turn a layer; everywhere else cubing.js still
 * turns the camera. Only for fingers and pens: a mouse keeps looking around.
 */
export function listenForSwipes(
  host: HTMLElement,
  scene: () => { camera: Camera; cube: { matrixWorld: Matrix } } | null,
  onTurn: (move: string) => void,
): () => void {
  let swipe: { id: number; from: Point; sticker: Sticker; project: Project } | null = null

  const point = (e: PointerEvent): Point => {
    const box = host.getBoundingClientRect()
    return [e.clientX - box.left - box.width / 2, box.height / 2 - (e.clientY - box.top)]
  }
  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    if (swipe) {
      e.stopPropagation()
      return
    }
    const now = scene()
    if (!now) return
    const { clientWidth, clientHeight } = host
    const project: Project = (p: Vec) => {
      const [x, y, , w] = times(
        now.camera.projectionMatrix,
        times(now.camera.matrixWorldInverse, times(now.cube.matrixWorld, [...p, 1])),
      )
      return [((x / w) * clientWidth) / 2, ((y / w) * clientHeight) / 2]
    }
    const from = point(e)
    const sticker = stickerAt(project, from)
    if (!sticker) return
    e.stopPropagation()
    swipe = { id: e.pointerId, from, sticker, project }
  }
  const move = (e: PointerEvent) => {
    if (!swipe || e.pointerId !== swipe.id) return
    const to = point(e)
    const way: Point = [to[0] - swipe.from[0], to[1] - swipe.from[1]]
    if (Math.hypot(...way) < FAR_ENOUGH) return
    const turn = swipeMove(swipe.project, swipe.sticker, way)
    swipe = null
    onTurn(turn)
  }
  const up = (e: PointerEvent) => {
    if (e.pointerId === swipe?.id) swipe = null
  }

  // Before cubing.js hears of it.
  host.addEventListener('pointerdown', down, true)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  return () => {
    host.removeEventListener('pointerdown', down, true)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
  }
}
