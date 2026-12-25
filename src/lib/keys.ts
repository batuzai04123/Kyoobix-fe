/**
 * Keyboard layout for turning the cube. This is the csTimer virtual-cube
 * layout, the same one Onionhoney's trainer uses, so the habit carries over.
 */
export const KEY_TO_MOVE: Record<string, string> = {
  i: 'R',
  k: "R'",
  j: 'U',
  f: "U'",
  d: 'L',
  e: "L'",
  h: 'F',
  g: "F'",
  s: 'D',
  l: "D'",
  w: 'B',
  o: "B'",
  u: 'r',
  m: "r'",
  v: 'l',
  r: "l'",
  '5': 'M',
  '6': 'M',
  x: "M'",
  '.': "M'",
  t: 'x',
  y: 'x',
  b: "x'",
  n: "x'",
  ';': 'y',
  a: "y'",
  p: 'z',
  q: "z'",
}

/** First key listed for each move, for showing hints on buttons. */
export const MOVE_TO_KEY: Record<string, string> = Object.entries(KEY_TO_MOVE).reduce<Record<string, string>>(
  (map, [key, move]) => (move in map ? map : { ...map, [move]: key.toUpperCase() }),
  {},
)

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}
