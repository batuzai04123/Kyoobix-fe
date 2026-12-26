/**
 * Gradual changes for the 3D cube: fading stickers and a moving camera.
 *
 * cubing.js switches both at once. The camera can simply be set on every
 * frame. For the stickers, each one that changes gets a colour of its own
 * while it fades and is then handed back to cubing.js.
 */

import type { TwistyPlayer } from 'cubing/twisty'
import type { PieceMask } from '../cube/mask'
import { LOOK_MS, ease } from './cubeSpeed'

/** The few parts of three.js used here. */
interface Material {
  visible: boolean
  transparent: boolean
  opacity: number
  color: { clone(): Material['color']; lerpColors(a: Material['color'], b: Material['color'], t: number): unknown }
  clone(): Material
  dispose(): void
}
interface Mesh {
  isMesh?: boolean
  material: Material
}
interface PuzzleObject {
  traverse(visit: (o: Mesh) => void): void
  setStickeringMask?(mask: PieceMask): void
  scheduleRenderCallback?(): void
}

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Calls `frame` with 0..1, then `done`. Returns a function that stops it early. */
export function animate(ms: number, frame: (t: number) => void, done?: () => void): () => void {
  const start = performance.now()
  let id = requestAnimationFrame(function tick(now) {
    const t = Math.min(1, Math.max(0, (now - start) / ms))
    frame(ease(t))
    if (t < 1) id = requestAnimationFrame(tick)
    else done?.()
  })
  return () => cancelAnimationFrame(id)
}

/**
 * Fade every sticker to the look it has in `mask`. Null when the cube cannot
 * be faded; the caller should then switch at once. Stopping early leaves the
 * stickers as they are, so the next fade starts from what is on screen.
 */
export function fadeMask(puzzle: unknown, mask: PieceMask, ms: number, done: () => void): (() => void) | null {
  const cube = puzzle as PuzzleObject
  if (!cube.setStickeringMask) return null
  const before = new Map<Mesh, Material>()
  cube.traverse((o) => {
    if (o.isMesh) before.set(o, o.material)
  })
  cube.setStickeringMask(mask)

  const fades = [...before].flatMap(([mesh, from]) => {
    const to = mesh.material
    if (to === from || !to.color || !from.color) return []
    // A hidden sticker has no colour worth showing: fade the other one in or out.
    const mix = (to.visible ? to : from).clone()
    const start = (from.visible ? from : to).color.clone()
    const end = (to.visible ? to : from).color.clone()
    const alpha = [from.visible ? from.opacity : 0, to.visible ? to.opacity : 0]
    mix.transparent = from.transparent || to.transparent || !from.visible || !to.visible
    mesh.material = mix
    return [{ mesh, to, mix, start, end, alpha }]
  })
  const paint = (t: number) => {
    for (const f of fades) {
      f.mix.color.lerpColors(f.start, f.end, t)
      f.mix.opacity = f.alpha[0] + (f.alpha[1] - f.alpha[0]) * t
    }
    cube.scheduleRenderCallback?.()
  }
  paint(0)
  return animate(ms, paint, () => {
    for (const f of fades) {
      f.mesh.material = f.to
      f.mix.dispose()
    }
    done()
  })
}

/** Move the camera from wherever it is now, the short way round. */
export function swingCamera(p: TwistyPlayer, to: { latitude: number; longitude: number }): () => void {
  let stopped = false
  let stop = () => {}
  void p.experimentalModel.twistySceneModel.orbitCoordinates.get().then((from) => {
    if (stopped) return
    const turn = ((((to.longitude - from.longitude + 180) % 360) + 360) % 360) - 180
    stop = animate(LOOK_MS, (t) => {
      p.cameraLatitude = from.latitude + (to.latitude - from.latitude) * t
      p.cameraLongitude = from.longitude + turn * t
    })
  })
  return () => {
    stopped = true
    stop()
  }
}
