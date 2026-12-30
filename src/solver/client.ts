import { useEffect, useState } from 'react'
import type { BlockId, PieceId } from '../cube/block'
import type { BlockSolution } from '../cube/blockSolver'
import type { Analysis, RandomCase, SolverInfo, SolverReply, SolverRequest } from './protocol'

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void }
type Body = SolverRequest extends infer R ? (R extends { id: number } ? Omit<R, 'id'> : never) : never

class SolverClient {
  private worker: Worker
  private nextId = 1
  private pending = new Map<number, Pending>()
  private listeners = new Set<() => void>()

  progress = 0
  info: SolverInfo | null = null
  error: string | null = null
  readonly ready: Promise<SolverInfo>

  constructor(block: BlockId) {
    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (event: MessageEvent<SolverReply>) => {
      const reply = event.data
      if (reply.progress !== undefined) {
        this.progress = reply.progress
        this.notify()
        return
      }
      const p = this.pending.get(reply.id)
      if (!p) return
      this.pending.delete(reply.id)
      if (reply.error) p.reject(new Error(reply.error))
      else p.resolve(reply.result)
    }
    this.worker.onerror = (event) => {
      this.error = event.message || 'The solver could not start.'
      this.notify()
    }
    this.ready = this.call<SolverInfo>({ type: 'init', block }).then(
      (info) => {
        this.info = info
        this.progress = 1
        this.notify()
        return info
      },
      (err: Error) => {
        this.error = err.message
        this.notify()
        throw err
      },
    )
    this.ready.catch(() => {})
  }

  private call<T>(body: Body): Promise<T> {
    const id = this.nextId++
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject })
      this.worker.postMessage({ ...body, id })
    })
  }

  private notify() {
    this.listeners.forEach((l) => l())
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  async analyze(coord: number, slack = 1, limit = 12): Promise<Analysis> {
    await this.ready
    return this.call<Analysis>({ type: 'analyze', coord, slack, limit })
  }

  async distances(coords: number[]): Promise<number[]> {
    await this.ready
    return this.call<number[]>({ type: 'distances', coords })
  }

  /** A shortest way to finish each position, without turning the layer of `after` again first. */
  finishes = async (coords: number[], after: string): Promise<string[][]> => {
    await this.ready
    return this.call<string[][]>({ type: 'finishes', coords, after })
  }

  /** Positions where a turn before the join makes the last pieces easy. */
  async caseToPrepare(): Promise<RandomCase> {
    await this.ready
    return this.call<RandomCase>({ type: 'randomCase', depth: null, pad: 2, prepare: true })
  }

  /** depth null picks a depth the way real scrambles are distributed. */
  async randomCase(depth: number | null, home?: PieceId[]): Promise<RandomCase> {
    await this.ready
    return this.call<RandomCase>({ type: 'randomCase', depth, pad: 2, home })
  }

  /** Shortest ways to finish the First Block together with the bottom-right edge. */
  async plusEdge(coord: number, edge: number, limit = 8): Promise<BlockSolution[]> {
    await this.ready
    return this.call<BlockSolution[]>({ type: 'plusEdge', coord, edge, limit })
  }
}

const clients = new Map<BlockId, SolverClient>()

export function getSolver(block: BlockId = 'fb'): SolverClient {
  let client = clients.get(block)
  if (!client) {
    client = new SolverClient(block)
    clients.set(block, client)
  }
  return client
}

export type { SolverClient }

export interface SolverStatus {
  solver: SolverClient
  ready: boolean
  progress: number
  info: SolverInfo | null
  error: string | null
}

/** Starts the solver on first use and re-renders as it builds. */
export function useSolver(block: BlockId = 'fb'): SolverStatus {
  const solver = getSolver(block)
  const [, bump] = useState(0)
  useEffect(() => solver.subscribe(() => bump((n) => n + 1)), [solver])
  return {
    solver,
    ready: solver.info !== null,
    progress: solver.progress,
    info: solver.info,
    error: solver.error,
  }
}
