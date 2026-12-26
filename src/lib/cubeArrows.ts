/**
 * Yellow arrows on the 3D cube that show where a piece travels.
 *
 * They are added to the cube itself, so they turn with the camera. Where the
 * cube hides an arrow it is still drawn faintly, because many of the pieces
 * worth pointing at sit on the back or the bottom.
 */

import { turnPath, type Vec } from '../cube/arrows'
import type { Travel } from '../cube/insight'
import { animate, prefersStill } from './cubeTransition'

const COLOR = 0xffd21f
const TUBE = 0.075
const HEAD = { length: 0.42, radius: 0.21 }
const SIDES = 10
const DRAW_MS = 600

/* The few parts of three.js used here, taken from the cube so that both share one copy. */
interface Geometry {
  setAttribute(name: string, attribute: unknown): void
  setIndex(index: number[]): void
  setDrawRange(start: number, count: number): void
  getAttribute(name: string): object
  dispose(): void
}
interface Material {
  color: { setHex(hex: number): { convertLinearToSRGB(): void } }
  dispose(): void
}
interface Mesh {
  isMesh?: boolean
  geometry: Geometry
  material: Material
  renderOrder: number
}
interface Cube {
  traverse(visit: (o: Mesh) => void): void
  add(o: Mesh): void
  remove(o: Mesh): void
  scheduleRenderCallback?(): void
}

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

/** A tube along the path with a cone at its end, as triangles in drawing order. */
function arrowShape(path: Vec[]) {
  const end = path[path.length - 1]
  const cut = path.findIndex((p) => Math.hypot(...sub(end, p)) < HEAD.length)
  const line = path.slice(0, cut + 1)
  // The path lies in one plane; its normal gives every ring the same "up".
  const normal = unit(cross(sub(path[Math.floor(path.length / 3)], path[0]), sub(end, path[0])))
  const points: number[] = []
  const index: number[] = []
  const ring = (at: Vec, along: Vec, radius: number) => {
    const side = unit(cross(along, normal))
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * 2 * Math.PI
      for (let k = 0; k < 3; k++) points.push(at[k] + radius * (Math.cos(a) * side[k] + Math.sin(a) * normal[k]))
    }
  }
  const join = (first: number) => {
    for (let i = 0; i < SIDES; i++) {
      const [a, b] = [first + i, first + ((i + 1) % SIDES)]
      index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES)
    }
  }
  line.forEach((p, i) => {
    ring(p, unit(sub(line[Math.min(i + 1, line.length - 1)], line[Math.max(i - 1, 0)])), TUBE)
    if (i > 0) join((i - 1) * SIDES)
  })
  const neck = line[line.length - 1]
  const along = unit(sub(end, neck))
  const base = line.length * SIDES
  ring(neck, along, HEAD.radius)
  ring(end, along, 0.001)
  join(base)
  points.push(...neck)
  for (let i = 0; i < SIDES; i++) index.push(base + 2 * SIDES, base + ((i + 1) % SIDES), base + i)
  return { points, index, headIndices: SIDES * 9 }
}

/** Draw the arrows; returns a function that takes them away. */
export function drawArrows(puzzle: unknown, arrows: readonly Travel[]): () => void {
  const cube = puzzle as Cube
  let sample: Mesh | null = null
  cube.traverse((o) => {
    if (o.isMesh && !sample) sample = o
  })
  if (!sample || arrows.length === 0) return () => {}
  const { constructor: MeshOf, material, geometry } = sample as Mesh
  const MeshClass = MeshOf as new (g: Geometry, m: Material) => Mesh
  const MaterialClass = material.constructor as new (o: object) => Material
  // A plain geometry, whichever special kind the sample happens to use.
  let proto = Object.getPrototypeOf(geometry) as object
  while (Object.hasOwn(Object.getPrototypeOf(proto) as object, 'setAttribute')) proto = Object.getPrototypeOf(proto) as object
  const GeometryClass = proto.constructor as new () => Geometry
  const Attribute = Object.getPrototypeOf(geometry.getAttribute('position')).constructor as new (a: Float32Array | number[], n: number) => object

  const drawn: { meshes: Mesh[]; geometry: Geometry; total: number; head: number }[] = []
  // Side 2 is "both sides". The first look is the faint one seen through the cube.
  const looks = [
    { side: 2, transparent: true, opacity: 0.38, depthTest: false, depthWrite: false },
    { side: 2, transparent: true, opacity: 1, depthTest: true, depthWrite: true },
  ].map((o) => {
    const m = new MaterialClass(o)
    m.color.setHex(COLOR).convertLinearToSRGB()
    return m
  })
  for (const a of arrows) {
    const shape = arrowShape(turnPath(a.from, a.move))
    const g = new GeometryClass()
    g.setAttribute('position', new Attribute(new Float32Array(shape.points), 3))
    g.setIndex(shape.index)
    const meshes = looks.map((m, i) => {
      const mesh = new MeshClass(g, m)
      mesh.renderOrder = 10 + i
      cube.add(mesh)
      return mesh
    })
    drawn.push({ meshes, geometry: g, total: shape.index.length, head: shape.headIndices })
  }
  // Drawn from tail to head, so that the direction is seen as well as the place.
  const paint = (t: number) => {
    for (const d of drawn) {
      const steps = Math.floor(((d.total - d.head) / 6) * t) * 6
      d.geometry.setDrawRange(0, t >= 1 ? d.total : steps)
    }
    cube.scheduleRenderCallback?.()
  }
  let stop = () => {}
  if (prefersStill()) paint(1)
  else {
    paint(0)
    stop = animate(DRAW_MS, paint)
  }
  return () => {
    stop()
    for (const d of drawn) {
      d.meshes.forEach((m) => cube.remove(m))
      d.geometry.dispose()
    }
    looks.forEach((m) => m.dispose())
    cube.scheduleRenderCallback?.()
  }
}
