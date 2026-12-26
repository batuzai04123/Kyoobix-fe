/**
 * Plays turns on a cubing.js player one after the other.
 *
 * On its own, cubing.js drops the turn in progress when a new one arrives, so
 * the cube jumps. Here the new turn waits, and the turns ahead of it speed up
 * so that the cube never falls far behind.
 */

import type { TwistyPlayer } from 'cubing/twisty'

interface Turn {
  /** The move to make, or null to take the last one back. */
  move: string | null
  /** Milliseconds, when nothing is waiting behind it. */
  ms: number
}

/** cubing.js takes this long for one turn at tempo 1. */
const TURN_MS = 500
/** With more turns waiting than this, go straight to the end. */
const MAX_WAITING = 6

export class TurnQueue {
  private readonly player: TwistyPlayer
  private waiting: Turn[] = []
  private current: Turn | null = null
  /** cubing.js has begun moving the layer. */
  private started = false

  constructor(player: TwistyPlayer) {
    this.player = player
    player.experimentalModel.catchUpMove.addFreshListener(({ move }) => {
      if (!this.current) return
      if (move) {
        this.started = true
      } else if (this.started) {
        this.current = null
        this.next()
      }
    })
  }

  /** Add a turn. False when too many are waiting; the caller should then `jump`. */
  add(turn: Turn): boolean {
    if (this.waiting.length >= MAX_WAITING) return false
    this.waiting.push(turn)
    if (this.current) this.setTempo()
    else this.next()
    return true
  }

  /** Show a position at once and forget everything that was still to come. */
  jump(setup: string, alg: string) {
    this.waiting = []
    this.current = null
    this.player.experimentalModel.catchUpMove.set({ move: null, amount: 0 })
    this.player.experimentalSetupAlg = setup
    this.player.alg = alg
    this.player.jumpToEnd()
  }

  private next() {
    const turn = this.waiting.shift()
    if (!turn) return
    this.current = turn
    this.started = false
    this.setTempo()
    if (turn.move === null) this.player.experimentalModel.experimentalRemoveFinalChild()
    else this.player.experimentalAddMove(turn.move, { cancel: false })
  }

  private setTempo() {
    if (this.current) this.player.tempoScale = (TURN_MS / this.current.ms) * (1 + 1.5 * this.waiting.length)
  }
}
