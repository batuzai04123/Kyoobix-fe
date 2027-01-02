# Roadmap

All phases are built. Each one covers a step of the method with lessons and a trainer. The research behind each phase is in [RESEARCH.md](./RESEARCH.md).

| Phase | Step | Status |
| --- | --- | --- |
| 0 | Know the method (what Roux is, why, comparison, terms, notation) | Built |
| 1 | First Block | Built |
| 2 | Second Block | Built |
| 3 | CMLL, two looks then one look | Built |
| 4 | Last Six Edges | Built |
| 5 | Whole solves | Built |

The First Block came first on purpose. It has no fixed recipe, it is the step learners find hardest, and how well it
goes decides how the rest of the solve goes.

All lessons of a phase are on one long page. An "On this page" list shows where the reader is. What a beginner does not
need yet comes at the end of the page, under its own heading. The trainers have two modes. **Simple** is the start: a few
levels and the help that a beginner needs. **Advanced** shows everything that is described below.

---

## Phase 0: Know the method (built)

Six lessons.

| Lesson | Covers |
| --- | --- |
| What Roux is | The four steps, with a cube that lights up the pieces of each step |
| Why Roux | Fewer moves, less memorising, no rotations, understanding over recipes |
| Roux and CFOP compared | Side-by-side table and who each method suits |
| Strengths and weaknesses | A list of both |
| Words and abbreviations | Glossary |
| Notation | Every turn, with a cube that responds to buttons and keys |

## Phase 1: First Block (built)

**Lessons**

1. Meet the block
2. What each turn touches
3. Pairs, squares and the line
4. A route that always works
5. Joining pieces without breaking others
6. Fewer moves with frameworks
7. Planning in inspection
8. Practice plan

**Trainer**

- Cases at an exact distance from solved, 1 to 9 moves, or drawn the way real scrambles fall.
- Scrambles that move only the block's pieces, or whole-cube scrambles with the same exact distance.
- Three colour settings: block only, others dimmed, all colours.
- Turn the cube with on-screen buttons or the keyboard. Undo, start over, new case.
- A live block diagram, a list of where each piece is, and an exact "moves to go" count. All can be switched off.
- "Where do I start?": counts the turns needed to join each of the four pairs, and starts with the easiest one. Over 400
  random positions this gives 7.3 moves on average; the shortest solutions average 6.8 (`src/cube/starts.ts`).
- "Show me the solution": all steps in one list, each with its moves and a short reason. The current step explains every
  turn, with its pieces lit and arrows on the cube, and one button plays it. Works from any position and for any listed solution.
- Looking ahead: a turn that its own step does not need is explained by the later pieces it prepares. Before a square is
  finished, the guide compares the layers that can be turned first and what each one leaves (`src/cube/lookahead.ts`).
  After a solve that was longer than needed, it shows the join where another first turn would have saved the most.
- "Prepare the last pair": positions where one turn before the square is the shortest way.
- "Show the next move" for a single hint.
- "Help me plan": a guide for planning during inspection. It asks one question at a time (find the pieces, choose a
  pair, find the turns of a step, follow the pieces that wait) and keeps each answer closed until it is asked for. At the
  end the cube goes back to the scramble, and the block is turned without the guide.
- From memory: plan the block first, then turn it without seeing its pieces. They turn grey with the first turn and
  come back when the block is done, or on request. Meanwhile the cube shows nothing, or only the Second Block pieces,
  which is where the eyes go in a real solve. Only the first try of a case counts. It has its own record per level, with
  a goal of 8 of the last 10 cases.
- Solutions: every shortest one, the ones a move longer, and the step-by-step route from the lessons, each cut into
  explained chunks and playable on the cube.
- The last 100 scrambles are kept in the browser, here and in every other trainer. A refresh brings the current one back,
  and older ones can be opened again from the scramble bar.
- A record per level, measured against the 90% and 50% benchmarks.

**Underneath**

- An exact table of all 5,322,240 block positions, built in about half a second in a background worker.
- A second solver that follows the taught route.
- Automated tests: the cube model against cubing.js, the solver's correctness, and every worked example in the
  lessons against its own explanation.

**Known limits of this phase**

- The block is always red on the left, on white. No choice of block colour yet.
- The solver uses U, D, L, R, F, B, M and wide r. It does not use rotations, wide l, or E and S slices, and it only
  answers while the red centre is on the left. The trainer says so if a rotation moves the centre away.
- Progress is kept in the browser's local storage, on one device.
- Equal-length solutions are ordered by a simple hand-made comfort score.

---

## Phase 2: Second Block (built)

**Lessons:** five pieces and four turns; R or r; the bottom-right edge; putting pairs in; a route that always works;
pair first; stuck pieces; seeing the next pair; from the First Block.

**Trainer:** cases by exact distance (1 to 14) or as real scrambles fall; drills for the last pair at the front and at
the back; whole-cube scrambles with the First Block done. The First Block trainer gained a goal that plans the block
and the bottom-right edge together.

**Different from the plan:** the lesson "the middle slice carries the centres" became "R or r". The original idea was
wrong; see section 6 of the research notes. A trainer mode that runs both blocks in a row was not made separately,
because the guided solve does it.

## Phase 3: CMLL (built)

**Lessons:** what the step does; reading the top; first look, twist; second look, place; recognising all 42; learning
and keeping them.

**Tools:** a list of all 42 cases with up to three sequences each and a mark for not started, learning or known; a
trainer with five drills (name the pattern, twist, place, name the case, solve in one look). It times recognition and
brings missed cases back more often. Advanced mode has a sixth drill, the two-corner rule for the last pair of the Second
Block (`src/content/lastPair.ts`).

**Different from the plan:** the eight separate lessons, one per group, became one case list with advice per group.
Missed cases return more often within a session, but there is no schedule spread over days.

## Phase 4: Last Six Edges (built)

**Lessons:** what is left; turning M well; good and bad edges; orienting; left and right edges; the last four edges;
joining the parts; two parts at once (EOLR).

**Trainer:** each part alone, the first two together, or all three. Bad edges light up on request. Every shortest
solution for every position.

## Phase 5: Whole solves (built)

- **Example solve.** Any scramble solved and explained, the way the lessons teach or as short as each step can be.
- **Guided solve.** Solve on screen; the colours follow the step you are on, with help on request.
- **Timer.** Fifteen seconds of inspection, a split for each step, averages of 5 and 12.
- **Solve splitter.** Paste a scramble and a solution in any colours; see where each step ends, how many moves it took
  and, when the solve is held as in the course, the fewest it could have taken.

---

## Not built

Ideas that were listed from the start and are still open.

**Learning**

- Choice of block colour, then several colours at once.
- A left-handed mirror of the whole course (block on the right first).
- Review of weak cases, spaced over days.
- Printable summary sheets.

**Trainer**

- Timing in the block and last-six-edges trainers, alongside move counts.
- Export and import of progress.
- For blocks from memory: a fifteen-second limit for looking, and the same practice for the block with the next edge and
  for the Second Block.
- Tune the comfort score against real solves.

**Engineering**

- Tidy the lint warnings (shared constants living in component files; effects that set state).
- Automated tests for the pages themselves. The cube model, solvers and every worked example are tested; the pages
  were only checked in a browser.
- Split the cubing.js chunks further or preload them, to shorten the first load.
- Test on real phones. The phone layout and the installed app were checked in Chrome with phone sizes and touch only.

---

## How the code is arranged

| Folder | Holds |
| --- | --- |
| `src/cube/` | The cube model: moves, piece tracking, both blocks, corners, last six edges, whole-cube progress, the coach that explains a solve |
| `src/solver/` | The background worker and the messages it understands, one worker per block |
| `src/components/` | The cube view, diagrams, worked-example player, case gallery, trainer parts |
| `src/pages/` | Lessons and tools, a folder per step |
| `src/content/` | Worked examples and corner cases, each with a test |
| `src/lib/` | Browser storage, keyboard, loading, solve statistics |
| `src/app/` | Navigation, the page frame, and the titles and descriptions for search engines |
| `build/` | The part of the build that writes every page as HTML |

[CONTRIBUTING.md](../CONTRIBUTING.md) explains how to add a lesson or a page.
