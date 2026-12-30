/// <reference lib="webworker" />
/**
 * Runs a block solver off the main thread. Each block gets its own worker,
 * told which one it is by the first message. Building the distance table
 * takes a moment, so the page stays responsive while it happens.
 */

import { BLOCKS, blockStateFromCoord } from '../cube/block'
import {
  beginnerRoutes,
  buildBlockTables,
  buildRouteTables,
  depthHistogram,
  distanceOf,
  finishAfter,
  randomCoordAtDepth,
  randomCoordToPrepare,
  randomCoordWith,
  randomSolutionOfLength,
  solveBlock,
  solveWithBottomRight,
  type BlockTables,
  type RouteTables,
} from '../cube/blockSolver'
import { invertAlg } from '../cube/moves'
import { loadPuzzle } from '../cube/puzzle'
import type { SolverReply, SolverRequest } from './protocol'

let tables: BlockTables | null = null
let routeTables: RouteTables | null = null

function need(): BlockTables {
  if (!tables) throw new Error('solver tables are not built yet')
  return tables
}

async function handle(req: SolverRequest): Promise<unknown> {
  switch (req.type) {
    case 'init': {
      if (!tables) {
        const puzzle = await loadPuzzle()
        const t0 = performance.now()
        tables = buildBlockTables(puzzle.solverCodeMoves, (fraction) => {
          postMessage({ id: req.id, progress: fraction } satisfies SolverReply)
        }, BLOCKS[req.block])
        routeTables = buildRouteTables(puzzle.solverCodeMoves, BLOCKS[req.block])
        return { histogram: depthHistogram(tables), maxDepth: tables.maxDepth, buildMs: Math.round(performance.now() - t0) }
      }
      return { histogram: depthHistogram(tables), maxDepth: tables.maxDepth, buildMs: 0 }
    }
    case 'analyze': {
      const t = need()
      return {
        distance: distanceOf(t, req.coord),
        solutions: solveBlock(t, req.coord, { slack: req.slack, limit: req.limit }),
        routes: routeTables ? beginnerRoutes(t, routeTables, blockStateFromCoord(req.coord)) : [],
      }
    }
    case 'distances': {
      const t = need()
      return req.coords.map((c) => distanceOf(t, c))
    }
    case 'finishes': {
      const t = need()
      return req.coords.map((c) => finishAfter(t, c, req.after))
    }
    case 'randomCase': {
      const t = need()
      const coord = req.prepare
        ? randomCoordToPrepare(t)
        : req.home
          ? randomCoordWith(t, req.home)
          : randomCoordAtDepth(t, req.depth ?? pickRealisticDepth(t))
      const distance = distanceOf(t, coord)
      let path: string[] | null = null
      for (const extra of [req.pad, req.pad + 1, req.pad - 1, 0]) {
        if (extra < 0) continue
        path = randomSolutionOfLength(t, coord, distance + extra)
        if (path) break
      }
      return { coord, distance, scramble: invertAlg(path ?? []) }
    }
    case 'plusEdge': {
      if (!routeTables) throw new Error('solver tables are not built yet')
      return solveWithBottomRight(need(), routeTables.codeMoves, req.coord, req.edge, req.limit)
    }
  }
}

/** Depth of a uniformly random position: how hard real scrambles are. */
function pickRealisticDepth(t: BlockTables): number {
  const total = t.levelStart[t.levelStart.length - 1]
  const pick = Math.floor(Math.random() * total)
  let d = 0
  while (t.levelStart[d + 1] <= pick) d++
  return d
}

self.onmessage = async (event: MessageEvent<SolverRequest>) => {
  const req = event.data
  try {
    const result = await handle(req)
    postMessage({ id: req.id, result } satisfies SolverReply)
  } catch (err) {
    postMessage({ id: req.id, error: err instanceof Error ? err.message : String(err) } satisfies SolverReply)
  }
}
