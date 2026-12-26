/**
 * How fast every cube animation runs: layer turns, playing a sequence, and
 * the fades and camera moves between looks. 1 is the original speed, 0.5 is
 * half as fast.
 */
export const CUBE_SPEED = 0.5

/** Milliseconds per quarter turn when a lesson plays a sequence. */
export const LESSON_PACE = 520 / CUBE_SPEED
/** The same for trainers and case lists. */
export const TRAINER_PACE = 470 / CUBE_SPEED
/** Milliseconds for a fade or a camera move. */
export const LOOK_MS = 700 / CUBE_SPEED

/** Half turns cover twice the distance, so they get more time. */
const turnLength = (move: string) => (move.includes('2') ? 1.5 : 1)

/** How long to wait after `move` before playing the next one. */
export const waitAfter = (move: string, pace: number) => pace * turnLength(move)

/**
 * How long a turn takes on screen. While a sequence plays, a turn fills
 * nearly all the time until the next one, so the cube never stands still
 * in between.
 */
export const turnTime = (move: string, { pace, speed }: { pace?: number; speed: number }) =>
  (pace ? pace * 0.96 : 500 / (speed * CUBE_SPEED)) * turnLength(move)

/** The one curve all cube motion follows: a gentle start, a gentle stop. */
export const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2
