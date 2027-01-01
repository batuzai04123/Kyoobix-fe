import { useEffect, useMemo, useRef, useState } from 'react'
import { TwistyPlayer } from 'cubing/twisty'
import { HOLD } from '../cube/block'
import type { PieceMask } from '../cube/mask'
import type { Travel } from '../cube/insight'
import { joinAlg } from '../cube/moves'
import { drawArrows } from '../lib/cubeArrows'
import { LOOK_MS, ease, turnTime } from '../lib/cubeSpeed'
import { fadeMask, prefersStill, swingCamera } from '../lib/cubeTransition'
import { listenForSwipes, type Camera } from '../lib/cubeSwipe'
import { fixDimWhite } from '../lib/dimWhite'
import { TurnQueue } from '../lib/turnQueue'
import { useNear } from '../lib/useNear'

export type CameraSide = 'left' | 'right'

export interface CubeViewProps {
  /** Moves that set the position up, written for the cube as we hold it. */
  scramble: string
  /** Moves made since, in order. Adding or taking back the last one is animated. */
  moves: readonly string[]
  mask: PieceMask
  /** Which side the camera looks from. The First Block lives on the left. */
  side?: CameraSide
  /** Show the hidden faces as floating stickers behind the cube. */
  hints?: boolean
  /** Turn speed for this cube, on top of the app-wide CUBE_SPEED. */
  speed?: number
  /** Milliseconds per quarter turn while a sequence plays; turns then run on without a stop. */
  pace?: number
  /** Arrows for pieces that are about to move. */
  arrows?: readonly Travel[]
  /** Switch to this mask at once, without a fade: for pieces that must not be seen any longer. */
  sudden?: boolean
  /** Called when a finger swipes over a layer. Without it, a swipe only turns the camera. */
  onTurn?: (move: string) => void
  label?: string
  className?: string
}

const CAMERA: Record<CameraSide, { latitude: number; longitude: number }> = {
  left: { latitude: 28, longitude: -34 },
  right: { latitude: 28, longitude: 34 },
}

const NO_ARROWS: readonly Travel[] = []

/** A 3D cube. It is made when the reader comes near it: see useNear. */
export function CubeView({ label = 'Cube', className = '', ...cube }: CubeViewProps) {
  const [box, near] = useNear<HTMLDivElement>()
  return (
    <div ref={box} role="img" aria-label={label} className={className}>
      {near && <Cube {...cube} />}
    </div>
  )
}

/**
 * cubing.js owns the canvas; this component only tells it which
 * position to show, and turns changes into motion: new moves turn, stickers
 * fade and the camera swings. A new scramble is shown at once.
 */
function Cube({
  scramble,
  moves,
  mask,
  side = 'left',
  hints = true,
  speed = 1.6,
  pace,
  arrows = NO_ARROWS,
  sudden = false,
  onTurn,
}: Omit<CubeViewProps, 'label' | 'className'>) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<TwistyPlayer | null>(null)
  const turns = useRef<TurnQueue | null>(null)
  /** The 3D cube inside the player, once it has loaded. */
  const puzzle = useRef<unknown>(null)
  const camera = useRef<Camera | null>(null)
  const [loaded, setLoaded] = useState(false)
  /** When the turn on screen will have finished. */
  const stillAt = useRef(0)
  /** The mask and side on screen; null until the first ones are set. */
  const looks = useRef<{ mask: PieceMask | null; side: CameraSide | null }>({ mask: null, side: null })
  const shown = useRef<{ scramble: string; moves: readonly string[] } | null>(null)
  /** True while the effects run that show a new scramble. */
  const newScramble = useRef(true)
  const timing = useRef({ pace, speed, sudden })
  // Masks are often rebuilt on every render; only a different look counts.
  const maskKey = useMemo(() => JSON.stringify(mask), [mask])
  const look = useMemo(() => JSON.parse(maskKey) as PieceMask, [maskKey])

  useEffect(() => {
    const p = new TwistyPlayer({
      puzzle: '3x3x3',
      background: 'none',
      controlPanel: 'none',
      viewerLink: 'none',
      backView: 'none',
      experimentalMovePressInput: 'none',
      experimentalDragInput: 'auto',
      cameraLatitudeLimit: 60,
    })
    p.style.width = '100%'
    p.style.height = '100%'
    host.current?.appendChild(p)
    player.current = p
    turns.current = new TurnQueue(p)
    shown.current = null
    looks.current = { mask: null, side: null }
    void p.experimentalCurrentThreeJSPuzzleObject().then((cube) => {
      if (player.current !== p) return
      puzzle.current = cube
      // The camera is there only once the cube is.
      void p.experimentalCurrentVantages().then(async ([view]) => {
        const seen = (await view?.camera()) as unknown as Camera | undefined
        if (player.current === p) camera.current = seen ?? null
      })
      fixDimWhite(cube)
      setLoaded(true)
      // Same curve for turns as for everything else on the cube.
      ;(cube as unknown as { ease: typeof ease }).ease = ease
    })
    return () => {
      p.remove()
      camera.current = null
      player.current = null
      turns.current = null
      puzzle.current = null
    }
  }, [])

  useEffect(() => {
    timing.current = { pace, speed, sudden }
  }, [pace, speed, sudden])

  useEffect(() => {
    const queue = turns.current
    if (!queue) return
    const prev = shown.current
    shown.current = { scramble, moves }
    newScramble.current = prev?.scramble !== scramble
    const step = prev && !newScramble.current ? moves.length - prev.moves.length : 0
    if (prev && Math.abs(step) === 1) {
      const [short, long] = step === 1 ? [prev.moves, moves] : [moves, prev.moves]
      const last = long[long.length - 1]
      if (short.every((m, i) => m === long[i])) {
        const ms = turnTime(last, timing.current)
        if (queue.add({ move: step === 1 ? last : null, ms })) {
          stillAt.current = Math.max(stillAt.current, performance.now()) + ms
          return
        }
      }
    }
    stillAt.current = 0
    queue.jump(`${HOLD} ${scramble}`, joinAlg(moves))
  }, [scramble, moves])

  useEffect(() => {
    const p = player.current
    if (!p) return
    const settle = () => {
      p.experimentalStickeringMaskOrbits = look
    }
    const changed = looks.current.mask !== null && looks.current.mask !== look && !newScramble.current
    looks.current.mask = look
    const fade = changed && !timing.current.sudden && puzzle.current && !prefersStill()
    const stop = fade ? fadeMask(puzzle.current, look, timing.current.pace ?? LOOK_MS, settle) : null
    if (!stop) settle()
    return stop ?? undefined
  }, [look])

  // Runs after the two effects above: from here on, changes are gradual again.
  useEffect(() => {
    newScramble.current = false
  }, [scramble, moves])

  useEffect(() => {
    const p = player.current
    if (!p) return
    const changed = looks.current.side !== null && looks.current.side !== side
    looks.current.side = side
    if (!changed || prefersStill()) {
      p.cameraLatitude = CAMERA[side].latitude
      p.cameraLongitude = CAMERA[side].longitude
      return
    }
    const stop = swingCamera(p, CAMERA[side])
    // Someone who grabs the cube takes over the camera.
    p.addEventListener('pointerdown', stop)
    return () => {
      stop()
      p.removeEventListener('pointerdown', stop)
    }
  }, [side])

  const arrowKey = JSON.stringify(arrows)
  useEffect(() => {
    if (!loaded || arrowKey === '[]') return
    let clear = () => {}
    // Wait for the layer to come to rest: the arrow is about the next turn.
    const id = window.setTimeout(
      () => {
        if (puzzle.current) clear = drawArrows(puzzle.current, JSON.parse(arrowKey) as Travel[])
      },
      Math.max(0, stillAt.current - performance.now()),
    )
    return () => {
      window.clearTimeout(id)
      clear()
    }
  }, [arrowKey, moves, loaded])

  useEffect(() => {
    if (player.current) player.current.hintFacelets = hints ? 'floating' : 'none'
  }, [hints])

  const turnable = onTurn !== undefined
  const turned = useRef(onTurn)
  useEffect(() => {
    turned.current = onTurn
  }, [onTurn])
  useEffect(() => {
    if (!turnable || !host.current) return
    return listenForSwipes(
      host.current,
      () =>
        camera.current && puzzle.current
          ? { camera: camera.current, cube: puzzle.current as { matrixWorld: Camera['projectionMatrix'] } }
          : null,
      (move) => turned.current?.(move),
    )
  }, [turnable])

  return <div ref={host} className={`size-full ${turnable ? 'touch-none select-none' : ''}`} />
}
