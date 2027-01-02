import type { ComponentType } from 'react'
import { Notation, ProsCons, RouxVsCfop, Terms, WhatIsRoux, WhyRoux } from './basics'
import * as cmll from './cmll/lessons'
import * as fb from './fb/lessons'
import * as lse from './lse/lessons'
import * as sb from './sb/lessons'

/** The text of every lesson, by its name in app/curriculum.ts, which has their order and titles. */
export const LESSONS: Record<string, ComponentType> = {
  'what-is-roux': WhatIsRoux,
  notation: Notation,
  terms: Terms,
  'why-roux': WhyRoux,
  'roux-vs-cfop': RouxVsCfop,
  'pros-and-cons': ProsCons,

  'the-block': fb.TheBlock,
  'free-moves': fb.FreeMoves,
  shapes: fb.Shapes,
  'beginner-route': fb.BeginnerRoute,
  'joining-pieces': fb.JoiningPieces,
  frameworks: fb.Frameworks,
  inspection: fb.Inspection,
  practice: fb.Practice,

  'four-turns': sb.FourTurns,
  'r-or-wide': sb.RorWide,
  'bottom-edge': sb.BottomEdge,
  pairs: sb.PairsOnTop,
  route: sb.SbRoute,
  'stuck-pieces': sb.StuckPieces,
  'pair-first': sb.PairFirst,
  lookahead: sb.Lookahead,
  'from-first-block': sb.FromFirstBlock,
  'two-corner-rule': sb.TwoCornerRule,

  'the-step': cmll.TheStep,
  'reading-the-top': cmll.ReadingTheTop,
  'two-look-twist': cmll.TwoLookTwist,
  'two-look-place': cmll.TwoLookPlace,
  recognition: cmll.Recognition,
  memory: cmll.Memory,

  'whats-left': lse.WhatsLeft,
  'turning-m': lse.TurningM,
  'good-and-bad': lse.GoodAndBad,
  orienting: lse.Orienting,
  'left-and-right': lse.LeftRight,
  'last-four': lse.LastFour,
  joining: lse.Joining,
  eolr: lse.Eolr,
}
