/**
 * The 42 corner cases.
 *
 * Case names, viewing angles and algorithms come from SpeedCubeDB
 * (speedcubedb.com/a/3x3/CMLL), most popular first. A U turn at the start of
 * an algorithm lines the case up from the angle it is shown at. Every
 * algorithm is checked by cmll.test.ts: it must solve the four corners and
 * leave both blocks standing.
 *
 * Saved progress uses the ids, so an id stays the same when a name changes.
 */

export type CmllGroupId = 'o' | 's' | 'as' | 'l' | 'u' | 't' | 'pi' | 'h'

export interface CmllCase {
  id: string
  group: CmllGroupId
  name: string
  algs: string[]
}

export const CMLL_CASES: CmllCase[] = [
  { id: "o-adjacent", group: 'o', name: "Adjacent", algs: ["R U R' F' R U R' U' R' F R2 U' R'", "R U R' U' R' F R2 U' R' U' R U R' F'", "r U R' F' R U R' U' R' F R2 U' r'"] },
  { id: "o-diagonal", group: 'o', name: "Diagonal", algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'", "R U' R2 F R F' R U' B U2 B' R'", "F R' F R2 U' R' U' R U R' F' R U R' U' F'"] },
  { id: "s-left-bar", group: 's', name: "Left bar", algs: ["U R U R' U R U2 R'", "R' U2 R U R' U R", "U r U R' U R U2 r'"] },
  { id: "s-x", group: 's', name: "X", algs: ["U L' U2 L U2 r U' r' F", "U r' F2 r U2 r U' r' F", "U L' U2 L U2 L F' L' F"] },
  { id: "s-up-slash", group: 's', name: "Up slash", algs: ["U F R' F' R U2 R U2 R'", "U M F R' F' R U2 R U2 r'", "U M F R' F' r U2 R U2 R'"] },
  { id: "s-columns", group: 's', name: "Columns", algs: ["U R U R' U' R' F R F' R U R' U R U2 R'", "R U R' U R U' R D R' U' R D' R2", "U2 r' F' r2 U R' F' r' F R2 U' R'"] },
  { id: "s-right-bar", group: 's', name: "Right bar", algs: ["U' R U R' U R' F R F' R U2 R'", "U' R U R' U r' F R F' r U2 R'", "U' R U R' F' R U R' U R U2 R' F R U' R'"] },
  { id: "s-down-slash", group: 's', name: "Down slash", algs: ["U r U' r' F R' F' R", "U R U' r' F R' F' r", "U R U' L' U R' U' L"] },
  { id: "as-right-bar", group: 'as', name: "Right bar", algs: ["U R' U' R U' R' U2 R", "U2 R U2 R' U' R U' R'", "U' L' U' L U' L' U2 L"] },
  { id: "as-columns", group: 'as', name: "Columns", algs: ["U2 R U R2 F' r F R U' r2 F r", "U' R2 D R' U R D' R' U R' U' R U' R'", "U2 R' U' R U' R' U R' D' R U R' D R2"] },
  { id: "as-down-slash", group: 'as', name: "Down slash", algs: ["U' F' L F L' U2 L' U2 L", "U' F' r U r' U2 r' F2 r", "U' F' r U r' U2 L' U2 L"] },
  { id: "as-x", group: 'as', name: "X", algs: ["U' R U2 R' U2 R' F R F'", "U' R U2 R' U2 r' F R F' M'", "U' R U R' U' R' F R2 U R' U' F'"] },
  { id: "as-up-slash", group: 'as', name: "Up slash", algs: ["U' R' F R F' r U r'", "U' r' F R F' r U R'", "U' L' U R U' L U R'"] },
  { id: "as-left-bar", group: 'as', name: "Left bar", algs: ["U R U2 R' F R' F' R U' R U' R'", "R' U' R U' R' U R' F R F' U R", "U R U2 r' F R' F' r U' R U' R'"] },
  { id: "l-best", group: 'l', name: "Best", algs: ["U' F' r U r' U' r' F r", "U2 F R U' R' U' R U R' F'", "R2 D' R U' R' D R U R"] },
  { id: "l-good", group: 'l', name: "Good", algs: ["U2 F R' F' R U R U' R'", "U2 F R' F' r U R U' r'", "U2 R U R' U' R' F R F' R U R' U' R' F R F'"] },
  { id: "l-pure", group: 'l', name: "Pure", algs: ["R U R' U R U' R' U R U' R' U R U2 R'", "R U2 R' U' R U R' U' R U R' U' R U' R'", "U' R' U2 R U R' U' R U R' U' R U R' U R"] },
  { id: "l-front-commutator", group: 'l', name: "Front commutator", algs: ["U2 R U2 R D R' U2 R D' R2", "U2 R U2 r D r' U2 r D' r' R'", "R U R' U R' F R F' U2 R' F R F'"] },
  { id: "l-diagonal", group: 'l', name: "Diagonal", algs: ["U2 R U2 R2 F R F' R U2 R'", "U2 r U2 R2 F R F' R U2 r'", "R' U' R U R' F' R U R' U' R' F R2"] },
  { id: "l-back-commutator", group: 'l', name: "Back commutator", algs: ["U R' U2 R' D' R U2 R' D R2", "U2 R U R' U' R' F R2 U' R' U R U R' F'", "U2 r D r' U2 r D' r' U2 r' U' r"] },
  { id: "u-up-slash", group: 'u', name: "Up slash", algs: ["U2 R2 D R' U2 R D' R' U2 R'", "U2 R r D r' U2 r D' r' U2 R'", "F R' F' U2 R U R U' R' U R' U R"] },
  { id: "u-down-slash", group: 'u', name: "Down slash", algs: ["R2 D' R U2 R' D R U2 R", "R' F R U R' F R U F U2 F'", "U2 L2 D' L U2 L' D L U2 L"] },
  { id: "u-bottom-row", group: 'u', name: "Bottom row", algs: ["R' U' R U' R' U2 R2 U R' U R U2 R'", "U' R2 F2 r U r' F R2 U2 r' U' r", "R2 F U' F U F2 R2 U' R' F R"] },
  { id: "u-rows-1", group: 'u', name: "Rows", algs: ["U' F R2 D R' U R D' R2 U' F'", "F U R2 D R' U' R D' R2 F'", "U' R' U' R F R2 D' R U R' D R2 U' F'"] },
  { id: "u-rows-2", group: 'u', name: "X", algs: ["U2 r U' r' U r' D' r U' r' D r", "F R U' R' U R U R' U R U' R' F'", "r' U r' D' r U r' D r U' r"] },
  { id: "u-upper-row", group: 'u', name: "Upper row", algs: ["U' F R U R' U' F'", "U F U R U' R' F'", "U' F U' R' U R U F' R' U2 R"] },
  { id: "t-left-bar", group: 't', name: "Left bar", algs: ["U' R U R' U' R' F R F'", "U' r U R' U' r' F R F'"] },
  { id: "t-right-bar", group: 't', name: "Right bar", algs: ["U L' U' L U L F' L' F", "U r' F' r U r U' r' F", "U' F R U' R' U R U R' F'"] },
  { id: "t-rows", group: 't', name: "Rows", algs: ["R U2 R' U' R U' R2 U2 R U R' U R", "F R' F R2 U' R' U' R U R' F2", "r' U r U2 R2 F' r U' r' F2 R2"] },
  { id: "t-bottom-row-1", group: 't', name: "Bottom row", algs: ["r' U r U2 R2 F R F' R", "R U R2 F R F' U r U r'", "U2 r U' r' U' F R' F' R2 U' R'"] },
  { id: "t-bottom-row-2", group: 't', name: "Top row", algs: ["r' D' r U r' D r U' r U r'", "U R' D R U' R U R' U R' D' R", "U2 F R U R' U' R U' R' U' R U R' F'"] },
  { id: "t-columns", group: 't', name: "Columns", algs: ["U2 r U' r2 D' r U2 r' D r2 U r'", "U2 r2 D' r U r' D r2 U' r' U' r", "R' U R2 D r' U2 r D' R2 U' R"] },
  { id: "pi-right-bar", group: 'pi', name: "Right bar", algs: ["F R U R' U' R U R' U' F'", "r' U r2 U' r2 U' r2 U r'", "U2 F U R U' R' U R U' R' F'"] },
  { id: "pi-down-slash-1", group: 'pi', name: "Down slash", algs: ["U F R' F' R U2 R U' R' U R U2 R'", "U F U R U' R2 F' R U2 R U2 R'", "U M F R' F' r U2 R U' R' U R U2 R'"] },
  { id: "pi-down-slash-2", group: 'pi', name: "X", algs: ["R' F2 D R2 U' R2 D' F2 R", "U' R' F R U F U' R U R' U' F'", "r' F2 D R2 U' R2 D' F2 r"] },
  { id: "pi-up-slash", group: 'pi', name: "Up slash", algs: ["R U2 R' U' R U R' U2 R' F R F'", "R U2 R' U2 R' F R2 U R' U' F'", "R U2 R' U' R U R' U2 r' F R F' M'"] },
  { id: "pi-columns", group: 'pi', name: "Columns", algs: ["U' r U' r2 D' r U r' D r2 U r'", "U2 R' F R F' r U' r' U' R U' R'", "U2 R' F R F' r U' R' U' R U' r'"] },
  { id: "pi-left-bar", group: 'pi', name: "Left bar", algs: ["U' R' U' R' F R F' R U' R' U2 R", "R' F' U' F U' R U R' U R", "U2 R U R' U R U' B U' B' R'"] },
  { id: "h-columns", group: 'h', name: "Columns", algs: ["U R U R' U R U' R' U R U2 R'", "R U2 R' U' R U R' U' R U' R'", "r U' r' U' r U r' U r U r'"] },
  { id: "h-rows", group: 'h', name: "Rows", algs: ["F R U R' U' R U R' U' R U R' U' F'", "F U R U' R' U R U' R' U R U' R' F'", "F U' R2 D R' U2 R D' R2 U F'"] },
  { id: "h-column-1", group: 'h', name: "Column", algs: ["R' F2 D R2 U R2 D' F2 R", "U R U2 R2 F R F' U2 R' F R F'", "U' F R U R' U' R U' R' U R U R' F'"] },
  { id: "h-column-2", group: 'h', name: "Row", algs: ["U2 r U' r2 D' r U' r' D r2 U r'", "U' R U R' U R U r' F R' F' r", "U' R U R' U R U L' U R' U' L"] },
]
