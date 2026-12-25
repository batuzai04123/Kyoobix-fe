import { useEffect, useRef } from 'react'
import { TwistyPlayer } from 'cubing/twisty'
import { HOLD } from '../cube/block'
import type { PieceMask } from '../cube/mask'
import { joinAlg } from '../cube/moves'

export type CameraSide = 'left' | 'right'

export interface CubeViewProps {
  /** Moves that set the position up, written for the cube as we hold it. */
  scramble: string
  /** Moves made since, in order. One new move at the end is animated. */
  moves: readonly string[]
  mask: PieceMask
  /** Which side the camera looks from. The First Block lives on the left. */
  side?: CameraSide
  /** Show the hidden faces as floating stickers behind the cube. */
  hints?: boolean
  /** Turn speed multiplier. */
  speed?: number
  label?: string
  className?: string
}

const CAMERA: Record<CameraSide, { latitude: number; longitude: number }> = {
  left: { latitude: 28, longitude: -34 },
  right: { latitude: 28, longitude: 34 },
}

/**
 * A 3D cube. cubing.js owns the canvas; this component only tells it which
 * position to show and animates single new moves.
 */
export function CubeView({
  scramble,
  moves,
  mask,
  side = 'left',
  hints = true,
  speed = 1.6,
  label = 'Cube',
  className,
}: CubeViewProps) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<TwistyPlayer | null>(null)
  const shown = useRef<{ scramble: string; moves: readonly string[] } | null>(null)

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
    shown.current = null
    return () => {
      p.remove()
      player.current = null
    }
  }, [])

  useEffect(() => {
    const p = player.current
    if (!p) return
    const prev = shown.current
    const oneMore =
      prev !== null &&
      prev.scramble === scramble &&
      moves.length === prev.moves.length + 1 &&
      prev.moves.every((m, i) => m === moves[i])
    if (oneMore) {
      p.experimentalAddMove(moves[moves.length - 1], { cancel: false })
    } else {
      p.experimentalSetupAlg = `${HOLD} ${scramble}`
      p.alg = joinAlg(moves)
      p.jumpToEnd()
    }
    shown.current = { scramble, moves }
  }, [scramble, moves])

  useEffect(() => {
    if (player.current) player.current.experimentalStickeringMaskOrbits = mask
  }, [mask])

  useEffect(() => {
    const p = player.current
    if (!p) return
    p.cameraLatitude = CAMERA[side].latitude
    p.cameraLongitude = CAMERA[side].longitude
  }, [side])

  useEffect(() => {
    if (player.current) player.current.hintFacelets = hints ? 'floating' : 'none'
  }, [hints])

  useEffect(() => {
    if (player.current) player.current.tempoScale = speed
  }, [speed])

  return <div ref={host} role="img" aria-label={label} className={className} />
}
