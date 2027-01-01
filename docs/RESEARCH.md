# Research notes: teaching the Roux method

These notes are the research behind the course and trainer in this repository. They cover the whole method, with
the most depth on the First Block. What is built and what is still open is in [ROADMAP.md](./ROADMAP.md).

Numbers in this document come from three places, and each is labelled:

- **Computed here**: produced by this project's own solver and checked by its test suite.
- **Community figure**: commonly quoted by Roux solvers and tutorials. Reasonable, but averages of this kind vary by
  solver and by how moves are counted.
- **From the Frameworks guide**: taken from the guide *Frameworks: a structured approach to blocks*.

## Contents

1. [Sources](#1-sources)
2. [The method in brief](#2-the-method-in-brief)
3. [Why Roux, and how it compares with CFOP](#3-why-roux-and-how-it-compares-with-cfop)
4. [Terms and notation](#4-terms-and-notation)
5. [First Block](#5-first-block)
6. [Second Block](#6-second-block)
7. [CMLL](#7-cmll)
8. [Last Six Edges](#8-last-six-edges)
9. [What was learned from Onionhoney's trainer](#9-what-was-learned-from-onionhoneys-trainer)
10. [Notes on cubing.js](#10-notes-on-cubingjs)
11. [Things not verified](#11-things-not-verified)

---

## 1. Sources

| Source | What it contributed |
| --- | --- |
| *Frameworks: a structured approach to blocks* | The central teaching idea for the First Block: plan to a known position 1 to 4 moves from solved and finish it automatically. Also the practice benchmarks, the list of things to look for in a scramble, and the three ways of ordering the Second Block. |
| [onionhoney/roux-trainers](https://github.com/onionhoney/roux-trainers) and the [live trainer](https://onionhoney.github.io/roux-trainers/#fbdr) | The model for the trainer: difficulty chosen by distance from solved, scrambles that touch only the relevant pieces, solutions ranked by length and ease of turning, and the keyboard layout. |
| [cubing.js](https://github.com/cubing/cubing.js) and its docs at js.cubing.net | The 3D cube, move parsing, puzzle state, random scrambles and the full-cube solver used to make whole-cube scrambles. |
| [SpeedCubeDB CMLL](https://speedcubedb.com/a/3x3/CMLL) | The case list and grouping for the corner step: 42 cases in 8 groups. Case names, viewing angles and up to three sequences per case are used in the app, each one checked on the cube model. |
| Community tutorials and forum threads | Background facts: history, average move counts, how the method compares with CFOP. |

---

## 2. The method in brief

Roux was published in 2003 by the French cuber Gilles Roux. It solves the cube in four steps:

| Step | What gets solved | Turns used | Typical length (community figure) |
| --- | --- | --- | --- |
| 1. First Block (FB) | A 1x2x3 block on the left: the left centre, three edges, two corners | Any | 7 to 9 moves |
| 2. Second Block (SB) | The matching 1x2x3 block on the right | R, r, U, M | 13 to 15 moves |
| 3. CMLL | The four corners of the top layer, in one memorised sequence | A sequence of about 10 moves | 9 to 11 moves |
| 4. Last Six Edges (LSE) | The four top edges, the two bottom edges of the middle slice, and the centres | M, U | 12 to 14 moves |

After step 2 the cube has two finished blocks with a gap between them: the top layer and the middle slice are still
open. That gap is what makes the rest efficient. The corner sequences are free to disturb the six open edges, so they
are shorter than the last-layer sequences of layer-based methods, and the ending is solved with only two kinds of
turn.

The method has two halves that feel different. Steps 1 and 2 are **understood**: there is nothing to memorise, and
skill comes from seeing how pieces move. Steps 3 and 4 are **recognised**: a fixed set of cases, each with a known
answer.

---

## 3. Why Roux, and how it compares with CFOP

CFOP (cross, first two layers, orient last layer, permute last layer) is the method most cubers use, so it is the
natural comparison.

| | Roux | CFOP |
| --- | --- | --- |
| Moves per solve (community figure) | About 48 | About 55 to 60 |
| Sequences to memorise | 42 for the corners; 9 are enough to start | 78 for the last layer (57 + 21); about 16 are enough to start |
| Cube rotations during a solve | None after the first block | Several during the first two layers |
| Turns in the second half | Mostly R, U, M and wide r | Mostly R, U, L, F and rotations |
| What the first step asks of you | Free-form planning of five pieces | A four-piece cross, simpler to plan |
| Looking ahead | Harder at first: block pieces can be anywhere, including hidden faces | Easier at first: pairs are found in the top layer |
| Learning material | Less of it, and more varied in quality | A great deal, at every level |
| One-handed and big cubes | Good one-handed; awkward on big cubes because of the slice turns | Carries over directly to big cubes |

### Strengths

- **Fewer moves.** Roughly ten fewer per solve than CFOP.
- **Less memorising.** Nine sequences get you solving. The full corner set is 42.
- **No rotations.** After the first block the cube stays in one grip.
- **It teaches how the cube works.** Half the solve is building blocks by understanding, which carries over to
  fewest-moves solving and to other methods.
- **The ending is light.** The last six edges use two kinds of turn and very few cases.

### Weaknesses

- **The first block is hard to plan.** There is no fixed recipe, and it decides how the rest of the solve goes. This
  is the reason the course starts there and spends so long on it.
- **Middle-slice turns need practice.** Fast, accurate M turns are a skill of their own, and they need a cube that
  turns well in the middle layer.
- **Lookahead comes slowly.** Pieces hide on the back and bottom faces.
- **Fewer people to learn from.** Most tutorials, example solves and coaches are for CFOP.

### Is it fast enough?

Yes. Roux solvers have ranked among the very fastest in the world; Sean Patrick Villanueva has been ranked second in
the world by 3x3 average. The method has not held the 3x3 single or average world record, and most record holders
use CFOP, which also reflects how many more people use it. For anyone not already competing at the top, the method
is not the limit.

---

## 4. Terms and notation

### Hold used throughout

**Yellow on top, green in front, red on the left**, which puts white on the bottom, orange on the right and blue at
the back. The First Block is built around the red centre, on white.

In cubing.js terms this is the standard orientation (white top, green front) turned by `z2`. Every scramble in the
app is applied after that turn, so a scramble can be copied onto a real cube held the same way.

### Turns

| Letter | Layer | Clockwise means |
| --- | --- | --- |
| U, D | Top, bottom | Clockwise looking at that face |
| L, R | Left, right | Clockwise looking at that face |
| F, B | Front, back | Clockwise looking at that face |
| M | Middle slice between left and right | Same direction as L (top comes towards you) |
| r, l | Wide turns: R or L together with the middle slice | Same direction as R or L |
| x, y, z | The whole cube | Same direction as R, U, F |

A letter alone is a quarter turn clockwise. An apostrophe (`R'`) is anticlockwise. A 2 (`R2`) is a half turn.

Two relationships are worth knowing early: `r` is `R` plus `M'`, and `M` can be done as `r' R`. The solver treats
`R M'` and `r` as the same thing and only ever shows one spelling.

### Abbreviations

| Term | Meaning |
| --- | --- |
| FB, SB | First Block, Second Block |
| CMLL | Corners of the last layer, solved while the middle slice is still open |
| LSE | Last Six Edges |
| EO | Edge orientation: whether an edge faces the right way |
| 4a, 4b, 4c | The three parts of the last six edges |
| EOLR | Doing 4a and the left and right edges of 4b together |
| DL, FL, BL | The three edge places in the first block: bottom-left, front-left, back-left |
| DLF, DLB | The two corner places in the first block |
| Pair | A corner joined to the side edge above it |
| Square | A pair joined to the bottom edge: a 1x2x2 |
| Line | Both corners with the bottom edge between them: a 1x1x3 |
| Framework | A recognised position a few moves from a finished block |
| STM | Slice turn metric: every turn of one layer, including M, counts as one move |
| Inspection | The fifteen seconds allowed for looking before a timed solve |
| Lookahead | Finding the next pieces while still turning the current ones |

### Piece names used in the app

Pieces are named by colour, since that is what a learner sees: "the white-red edge", "the white-red-green corner".
Places are named by position: "bottom-left", "top-front-right". The letter codes (DL, DLF) appear as a secondary
label only.

---

## 5. First Block

### 5.1 The pieces

| Piece | Home | How to recognise it |
| --- | --- | --- |
| Red centre | Left | Fixed; it defines where the block goes |
| White-red edge | Bottom-left (DL) | The bottom edge of the block |
| Green-red edge | Front-left (FL) | |
| Blue-red edge | Back-left (BL) | |
| White-red-green corner | Bottom-left-front (DLF) | |
| White-red-blue corner | Bottom-left-back (DLB) | |

A short rule finds them all: **every red piece that has no yellow on it.**

Only the red centre matters during the blocks. The white, yellow, green and blue centres sit on the middle slice and
move whenever it turns; they are put right during the last six edges. The lesson says so explicitly, because using
the white centre as a marker for "bottom" is a common early mistake.

### 5.2 The whole problem, solved exactly (computed here)

The five pieces can be arranged in **5,322,240** ways with the red centre on the left. The project's solver visits
every one of them and records its distance from solved, using 24 turns (U, D, L, R, F, B, M and wide r, each as a
quarter turn either way or a half turn) and counting each as one move.

| Shortest solution | Positions | Share |
| ---: | ---: | ---: |
| 0 | 1 | |
| 1 | 12 | |
| 2 | 160 | |
| 3 | 1,942 | 0.04% |
| 4 | 22,406 | 0.4% |
| 5 | 212,781 | 4.0% |
| 6 | 1,351,116 | 25.4% |
| 7 | 3,043,769 | 57.2% |
| 8 | 689,230 | 13.0% |
| 9 | 823 | 0.02% |

- No position needs more than **9 moves**.
- The average is **6.78 moves**.
- **96%** of positions need 6, 7 or 8.

What this means for teaching:

1. A learner taking 12 to 15 moves is not far off. The whole gap between a beginner and the theoretical best is five
   or six moves.
2. Positions 3 or 4 moves from solved are rare among random scrambles (under half a percent) but there are only a few
   tens of thousands of them, and they fall into families. They are the natural unit to drill.
3. A 7-move solution splits into "3 or 4 moves to reach something I recognise" plus "3 or 4 automatic moves". Both
   halves are small enough to hold in the head.

### 5.3 How the lessons are ordered

The First Block is taught in eight lessons plus the trainer. The order follows what a learner needs to be able to
see before the next idea makes sense.

| # | Lesson | The one idea | Interactive part |
| --- | --- | --- | --- |
| 1 | Meet the block | Find five pieces by colour combination, not by sticker | Pick a piece to light it alone on the cube |
| 2 | What each turn touches | U, R, M, r never disturb the block; F, B, D, L each carry a joined group | Turn one layer of a finished block and see what leaves |
| 3 | Pairs, squares and the line | Join pieces into shapes and move the shapes; joined is not the same as home | Gallery of each shape, at home and elsewhere |
| 4 | A route that always works | Bottom edge, then a square, then the last pair | Three worked solves, stepped move by move |
| 5 | Joining pieces without breaking others | The front face is a wheel with three docks; out, act, back | Seven worked cases |
| 6 | Fewer moves with frameworks | Plan to a known position, finish automatically | Four framework examples and the distance chart |
| 7 | Planning in inspection | A fixed order of looking; trace one piece at a time | None; it points into the trainer |
| 8 | Practice plan | Five stages, each with a test for moving on | None |

### 5.4 The core ideas

**A turn that takes a pair out is the turn that puts it in.** `F` lifts the front pair out of a finished block as a
pair. Run backwards, a made pair waiting on the front face is carried home in one turn. This single observation
replaces "insert the corner, then the edge" and is the basis of everything in lesson 5.

**Free turns shrink as you build.** Nothing built: everything is free. Bottom edge placed: L and D now move it.
Back square built: B joins them, and F is still free, which is what the front pair needs. Block built: only U, R, M
and r remain, which are the turns the rest of the solve uses.

**The front face is a wheel with three docks.** The front pair's home is the left column of the front face. Turning
that face carries the column to the top row, the right column and the bottom row. A made pair in any of them is one
turn from home:

| Pair is waiting on the | Red faces | Front pair goes in with | Back pair goes in with |
| --- | --- | --- | --- |
| Top row | Up | F' | B |
| Right column | Right | F2 | B2 |
| Bottom row | Down | F | B' |

**Out, act, back.** When the only useful turn would break something built, move the built part out of the way as one
shape, do the turn, and bring it back. The first and last turns are opposites. Most memorised sequences have this
shape inside them, so it is worth naming early.

**Flipped in place is not half done.** A piece in its own place facing the wrong way has to leave and come back. It
is treated exactly like a piece that is far away.

### 5.5 The beginner route, measured (computed here)

The route taught in lesson 4 is: bottom edge, then a square (front or back, whichever is nearer), then the last pair.
The project has a second solver that follows this route and picks the shortest moves within each stage.

- The bottom edge never needs more than **3 moves**. Of its 24 possible places and facings: 1 is already home,
  6 need one move, 13 need two, 4 need three.
- A square never needs more than **7 moves** from any position.
- Following the route perfectly averages **8.16 moves**, against **6.79** for the true shortest on the same sample.
  The longest route found was 11 moves.

So the route itself costs about a move and a half. The rest of a beginner's extra moves come from wandering inside a
stage, which practice removes. That is a useful thing to tell a learner: the method they are being taught is not a
crutch to be thrown away later.

Placing the bottom edge without flipping it comes down to two rules that follow from how turns work (a turn never
changes the sticker facing along its own axis):

- finishing with an L turn: the edge must already show **red on the left**;
- finishing with a D turn: the edge must already show **white on the bottom**.

### 5.6 Frameworks (from the Frameworks guide, with figures computed here)

The guide's argument: experienced solvers do not plan the first block to the end. They plan to a position they are
certain they can finish, then finish it without thinking. That position is a *framework*. The guide's practice
advice:

- Use a trainer set to a fixed distance from solved.
- Benchmarks: at least **90%** of 3-move cases solved in 3 moves, near instantly, where finding the pieces takes
  longer than solving them; at least **50%** of 4-move cases solved in 4.
- Past those benchmarks, stop drilling and solve real scrambles. The harder half of the skill is noticing that a
  framework can be reached, and that only grows on full scrambles.
- Take unlimited inspection time at first.
- On a scramble, look for: pairs already made; pairs that are joined to the wrong partner; and how each corner sits
  relative to its edge.
- Try more than one framework per scramble and learn to drop one quickly.

To see what the 3-move positions actually look like, all 1,942 were sorted by what is already built:

| What is already there | Positions | Share |
| --- | ---: | ---: |
| The bottom edge joined to a corner, nothing else | 739 | 38% |
| One pair made, nothing else | 370 | 19% |
| A square made but sitting away from home | 218 | 11% |
| Nothing joined | 157 | 8% |
| A square at home with the last pair loose | 144 | 7% |
| One pair made and the bottom edge home | 124 | 6% |
| Two pairs made | 101 | 5% |
| Two pairs made and the bottom edge home | 54 | 3% |
| Other (line at home, square at home with the pair made, and similar) | 35 | 2% |

Across all of them, at least one pair is made or home in **53%**, and a square is already home in **8%**. The
families the lesson teaches (square and pair, two pairs, both edges in the middle slice, everything on the top row)
were chosen from this breakdown.

### 5.7 Worked examples used in the lessons

Every worked example in the lessons is checked by a test that replays it on the cube model and confirms what its
explanation says: which piece is where before the move, and what is built after it. There are 14.

| Lesson | Example | Setup | Solution |
| --- | --- | --- | --- |
| 4 | Back square first | `L D' B U2 L U' F' U' L2` | `r D'` `M` `B` `U'` `R' U` `F'` |
| 4 | Front square first | `F' R' B D' B' r' B2 F2 L'` | `B' D` `F' U` `M'` `F'` `R'` `U2` `B` |
| 4 | A short one | `F M' B R' D r' U2 F' U'` | `r D'` `U' R2` `B'` `r'` `F'` |
| 5 | Pair on top | `F U'` | `U F'` |
| 5 | Pair on the right | `F U' R'` | `R U F'` |
| 5 | Edge round the middle | `F r'` | `r F'` |
| 5 | Corner comes up | `F U' F` | `F' U F'` |
| 5 | Pair on the bottom | `F' R2` | `R2 F` |
| 5 | Back pair, mirrored | `B' M'` | `M B` |
| 5 | Out, act, back | `D R' D'` | `D R D'` |
| 6 | Square and a made pair | `F U' R` | `R' U F'` |
| 6 | Bottom edge and two pairs | `B F U2` | `U2 F' B'` |
| 6 | One slice turn makes both pairs | `B F M` | `M' F' B'` |
| 6 | Everything on the top row | `B' F D` | `D' F' B` |

### 5.8 Inspection

The order of looking taught in lesson 7:

1. The bottom edge, and how it gets home.
2. The two corners. They are the awkward pieces, so the plan forms around them.
3. The two side edges, and which is nearer its corner.
4. The shape: is a pair made, or one turn from made? Do both corners sit by the bottom edge?
5. Trace: run the first moves mentally and follow where the next pieces go.

Tracing is built up in layers: first the bottom edge and one pair, then the whole square, then as far as a
framework, and only then with a fifteen-second limit.

**Turning from memory.** A block that was planned in inspection is turned without looking at its pieces. That is what
makes the plan worth having: the hands know the block, so the eyes are free to find the pieces of the Second Block.
The trainer practises this directly. With the first turn the five pieces turn grey, and they come back when the block
is done or when the learner asks for them. While they are grey, the cube shows nothing, or only the Second Block
pieces. Only the first try of a case goes into the record, because a case that went wrong could otherwise be repeated
until it fits. The goal of 8 solved out of the last 10 cases was chosen for this app; it does not come from a source.

**Learning to plan.** A finished solution does not teach planning, because the learner never has to find a turn or
follow a piece. "Help me plan" therefore asks first and answers second, in the order of the lesson: find the five
pieces, choose the pair that needs the fewest turns, find the turns of one step, and say where the waiting pieces are
after those turns. Every answer stays closed until it is asked for, and the cube shows no arrow before that. Then the
cube makes the turns of the step, so the learner can check the answer. At the end the cube goes back to the scramble and
the block is turned without the guide.

### 5.9 Why most of the cube is grey

Fifteen of the twenty movable pieces are irrelevant to this step. Three display settings exist:

- **Block only** (default): only the five pieces and the red centre are coloured. The other centres are kept faintly
  as a guide to how the cube is held.
- **Others dimmed**: every colour is present but the irrelevant ones are faded.
- **All colours**: a real cube.

The block is on the left and bottom, the faces seen least, so the default camera looks from the left and the three
hidden faces are drawn as loose stickers floating behind and below the cube. Both can be switched off to practise
finding hidden pieces the way a real cube forces you to.

### 5.10 Deliberately left for later

- **Choosing among several blocks.** Strong solvers consider more than one colour for the block and take the
  easiest. The course fixes red on the left and white on the bottom so the learner always looks for the same five
  pieces. Widening this is a roadmap item.
- **Planning the bottom-right edge with the first block** (often called FB plus DR). Onionhoney's trainer has a mode
  for it. It is now a goal in the First Block trainer, and the last Second Block lesson teaches it.
- **Timing.** This trainer measures moves, not seconds. The timer under "Whole solves" measures seconds.

---

## 6. Second Block

**The step.** The same 1x2x3 on the right, around the orange centre: the white-orange edge at the bottom-right (DR),
the green-orange and blue-orange side edges, and the two white-orange corners. To protect the first block only four
kinds of turn are used: R, r, U and M.

**Why it is easier to teach than the first block, and harder to do fast.** With four kinds of turn there are far
fewer ways for a piece to travel, so the same situations recur and become familiar quickly. But it is done without
inspection, straight after the first block, so it depends on lookahead.

**What the middle slice does here.** An earlier version of these notes said that the position of the centres matters
in this step. It does not. The block is built around the orange centre, which R, r, U and M cannot move, so the
green, white, blue and yellow centres can be anywhere until the last step. The slice matters because it carries
*edges* between the top and the bottom. That makes R or r the one real choice in every insert: r also brings an
edge up beside its corner.

**Three ways to order the work** (from the Frameworks guide):

| Order | How it goes | Trade-off |
| --- | --- | --- |
| Pair first | Make and insert a pair, then deal with the bottom-right edge | Fewest moves; hardest to see ahead |
| Bottom-right edge first | Place DR, then two pair insertions using R and U | Easiest to see ahead; a few more moves |
| Whichever is nearest | Decide per solve | What experienced solvers do |

The course teaches bottom-right-edge-first as the dependable route, then pair-first as the efficient one, the
same way the First Block teaches a route before frameworks.

**Other ideas to cover:** making pairs on the top layer; the three or four standard insertions and their mirrors;
getting a piece out of a wrong slot; using wide r in place of R to bring the bottom edge along; seeing the next pair
during an insertion; and the hand-over from the first block (planning the bottom-right edge or the first pair during
inspection).

### The whole problem, solved exactly (computed here)

With R, r, U and M only, there are **1,088,640** arrangements of the five pieces. None is more than 14 moves away
and the average is **9.96**.

| Moves | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Positions | 1 | 3 | 9 | 63 | 205 | 1,251 | 3,938 | 21,602 | 65,650 | 240,199 | 389,624 | 316,584 | 47,614 | 1,883 | 14 |

- **The taught route** (bottom edge, square, last pair) averages 11.7 moves, 17 at most in a sample of 1,500. Its
  three stages average 2.8, 6.0 and 4.6; the total is lower than their sum because turns merge where stages meet.
- **The bottom edge alone** can be in 17 wrong places and never needs more than five moves.
- **The last front pair**, with the rest home, has 209 wrong positions. None needs more than nine moves; 98 need six
  or fewer.
- **First Block and bottom edge together** average 7.7 moves at best, against 6.8 for the block alone (300 random
  scrambles).

---

## 7. CMLL

**The step.** Solve the four top corners with one sequence. The six open edges may be moved freely, which is why
these sequences can be shorter than ordinary last-layer ones.

### Two looks: nine sequences

1. **Twist** all four corners so yellow faces up. Ignoring where the corners are, there are seven patterns:

   | Pattern | Yellow stickers facing up |
   | --- | --- |
   | Sune | One corner |
   | Anti-Sune | One corner (the mirror image) |
   | H | None; two pairs facing opposite sides |
   | Pi | None; one pair facing one side, the others facing outward |
   | U | Two neighbours, the other two facing the same way |
   | T | Two neighbours, the other two facing opposite ways |
   | L | Two diagonal corners |

2. **Place** the corners. Either two neighbouring corners need to swap, or two diagonal ones do: two sequences.

Seven plus two is nine, and several of them are familiar to anyone who has learned a layer-by-layer method. This is
the right place to start: a learner can finish whole solves while the full set is still ahead of them.

### One look: 42 cases

The full set solves twist and placement together. The cases are grouped by the same patterns:

| Group | Cases |
| --- | ---: |
| O (all corners already twisted correctly) | 2 |
| H | 4 |
| Pi | 6 |
| U | 6 |
| T | 6 |
| Sune | 6 |
| Anti-Sune | 6 |
| L | 6 |
| **Total** | **42** |

Within a group, a case is identified from the colours of two or three stickers seen from one angle.

**Teaching plan.** Two looks first. Then the full set one group at a time, ordered by how often a group comes up and
how alike its sequences feel, with recognition taught before the sequence. Sune and Anti-Sune are good first groups
because their sequences are short and related.

### Checked and computed here

- All 648 arrangements of the four corners were listed. Ignoring turns of the top, they fall into the 42 cases plus
  "already solved".
- The sequences come from SpeedCubeDB. Each one shown was replayed: it solves its case and leaves both blocks
  standing. One submitted sequence was dropped because it uses z rotations.
- **Average length:** 9.8 moves in one look with the most popular sequences (6 to 17), 19.4 in two looks with the
  nine taught here, weighting each case by how often it occurs.
- **Recognition:** once a group is held at SpeedCubeDB's angle, three stickers on the top, front and right name the
  case. The first is compared with the other two (same, opposite, or neither). This was found by trying sticker
  combinations and is tested for every group. It is not claimed to be a standard system.
- Four SpeedCubeDB names cover two cases each (H Column, Pi Down Slash, U Rows, T Bottom Row). The app numbers them.

---

## 8. Last Six Edges

**The step.** Six edges are left (four on top, two at the bottom of the middle slice) together with the four centres
on that slice. Only M and U turns are needed, so nothing already solved can be damaged.

| Part | Goal | How it is recognised | Typical length |
| --- | --- | --- | --- |
| 4a: orient | Every edge faces the right way, so only half turns of the middle slice are needed afterwards | Count the wrongly facing edges on top and on the bottom; they always come in an even number | up to 11 moves, about 6 on average |
| 4b: left and right edges | Solve the top-left and top-right edges | Bring the two together at the bottom, then swing both up | up to 6 moves, 4.5 on average |
| 4c: middle slice | Solve the last four edges and the centres | One of a handful of patterns | up to 8 moves, 4.8 on average |

**What needs careful teaching.**

- **Good and bad edges.** An edge is facing the right way if its yellow or white sticker faces up or down. The
  centres are not fixed during this step, so the test has to be explained relative to where the centres currently
  are. This is the usual point of confusion.
- **M-turn technique.** This step is almost entirely M and U, so it is where speed is won or lost.
- **Recognising 4a cases** by their top and bottom counts (for example "two on top, two on the bottom"), each with
  one short answer.

**Later:** EOLR, which orients the edges and sets up the left and right edges in one go.

### The whole step, solved exactly (computed here)

M and U reach **184,320** positions. The app stores the distance of each one to all three goals, which takes less
than half a second.

| | Average | Longest |
| --- | ---: | ---: |
| Orient (4a) | 5.95 | 11 |
| Orient, and place left and right (4a and 4b together) | 8.46 | 15 |
| Everything | 11.14 | 20 |

- Doing the three parts one after another averages about 13 moves, less than the three averages added up, because
  among equally short ways the route picks the one that helps the next part. The first two parts take 9.7 one after another
  and 8.5 done together, which is what EOLR is worth.
- Every shortest orientation sequence taught ends with the same three moves, the "arrow" (three bad on top, one
  below). That is why the lesson teaches the arrow and how to reach it, not a list.
- In about half of all positions green or blue is on top, so one slice turn is needed before edges can be judged.
- After 4b there are 96 positions, counting the solved one.

---

## 9. What was learned from Onionhoney's trainer

These notes come from using the trainer and reading its code.

**What it does well**

- Difficulty is set by exact distance from solved, with a slider per mode.
- Two kinds of scramble: a short one that only disturbs the relevant pieces, and a full random state.
- It shows several solutions, sorted mainly by move count and then by how comfortable the moves are to turn.
- It can be driven entirely from the keyboard with the layout cubers already know from csTimer.
- Irrelevant stickers are greyed out.

**What this project took from it**

- Difficulty by distance from solved.
- Short and whole-cube scrambles.
- Ranking solutions by length, then by a turning-comfort score.
- The csTimer keyboard layout (I for R, J for U, F for U', and so on).

**What this project does differently**

- **Lessons come first.** Onionhoney's trainer is made for practice, and it is for people who already know the
  method. Here the trainer sits at the end of eight lessons and links back to them.
- **Solutions are explained.** Each solution is cut into chunks at the points where something visible happens, and
  each chunk says what it achieved ("Back square is home").
- **A step-by-step route is shown beside the shortest solution**, so a beginner sees the method they were taught
  applied to the scramble in front of them, as well as the clever answer.
- **Live feedback.** The block diagram and the "moves to go" counter update with every turn, and can be switched off
  for planning practice.
- **Progress is recorded per level** against the 90% and 50% benchmarks.
- **The cube is cubing.js**, not a custom renderer, so later steps get animation and masking for free.
- **The table is complete.** Every one of the 5,322,240 positions has a stored distance, so "moves to go" is exact
  after any turn.

---

## 10. Notes on cubing.js

Findings that were not obvious from the documentation and that later steps will rely on.

- **Version** 0.66.1.
- **Piece order.** Edges: `UF UR UB UL DF DR DB DL FR FL BR BL`. Corners: `UFR URB UBL ULF DRF DFL DLB DBR`.
  Centres: `U L F R B D`.
- **Applying a move** to a state: the piece that ends in place `i` is the one that was in place `perm[i]`, and its
  orientation is the old orientation plus `delta[i]`.
- **The hold.** With `z2` applied first, the block's pieces are cubing.js edges 1, 8 and 10 and corners 0 and 1,
  whose homes become DL, FL, BL, DLF and DLB.
- **Greying pieces out.** `experimentalStickeringMaskOrbits` accepts an object listing, for every piece, five
  facelet entries. Each entry can be regular, dim, ignored or invisible, and the floating hint stickers can be
  masked separately. Grey pieces have their floating stickers hidden, since grey and white were hard to tell apart.
- **Animating one move.** `experimentalAddMove(move, { cancel: false })` animates a single turn. Any other change
  (undo, restart, new scramble) resets the setup and sequence and jumps to the end.
- **Lazy drawing.** A cube is only drawn once it scrolls into view. A page with seven cubes is fine.
- **Whole-cube scrambles with a known block distance.** Fix the five block pieces where they are wanted, fill the
  other fifteen at random, correct the orientation sums and the permutation parity, solve the result with
  `experimentalSolve3x3x3IgnoringCenters`, and invert the solution.
- **Bundle size.** cubing.js loads its 3D code and solver as separate chunks of roughly 500 to 670 kB each. They are
  fetched on demand.

### How the block solver works

The same solver handles both blocks. The numbers here are for the first; the second is the same thing with fewer
turns.

- A piece's state is one number from 0 to 23: its place and its facing combined. The block is three edge numbers and
  two corner numbers.
- A breadth-first search from the solved block visits all 5,322,240 positions and stores each one's distance in a
  byte array. It takes about half a second in a browser and runs in a web worker, so the page never freezes.
- Solutions are found by walking downhill through the table. To avoid listing the same solution twice, moves follow
  a fixed order (never the same layer twice running; U before D; F before B; and only one spelling for `R M'`
  and `r`).
- "One move longer" solutions are filtered so that none is just a shortest solution with a wasted move added.
- Twenty-four whole-cube rotations give each piece a *frame*. Two pieces are joined exactly when their frames match,
  and a piece is home when its frame is the identity. This is what the block diagram and the explanations are built
  on.

---

## 11. Things not verified

- **Average move counts** per step (8, 15, 11, 14 and the totals of 48 and 55 to 60) are community figures, not
  measured here. The figures marked "computed here" in sections 5 to 8 are.
- **Rankings and records** change. The statement about world rankings was true of the sources read during research
  and should be rechecked against the World Cube Association's results before being quoted.
- **The speedsolving.com wiki** was not used as a source.
- **Finger tricks** for the middle slice and the advice on learning pace describe common practice. They were not
  measured or taken from a single source.
- **The turning-comfort score** used to rank equally short solutions is a simple hand-made scale (U and R cheap,
  B, D and slice turns dearer, half turns slightly dearer). It was not tuned against real solvers.
