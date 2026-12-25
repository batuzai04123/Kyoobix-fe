# Roux Trainer

A self-study course for the Roux method of solving the Rubik's cube, with a cube you can turn in the browser. The
method is taught one step at a time, from the first turn to whole solves: 37 lessons and 9 tools.

The cube is always held the same way: **yellow on top, green in front, red on the left.** Pieces that do not matter
for the step being taught are grey.

## Run it

```sh
npm install
npm run dev
```

Then open the address Vite prints (by default http://localhost:5173).

| Command | Does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build a static site into `dist/` |
| `npm run preview` | Serve the built site |
| `npx vitest run` | Run the tests |
| `npm run lint` | Lint |

The built site uses relative paths and hash-based addresses, so `dist/` can be served from any folder.

## What is in it

**Know the method.** What Roux is, why you might choose it, how it compares with CFOP, its strengths and weaknesses,
a glossary, and notation with a cube that responds to buttons and keys.

| Part | Lessons | Tools |
| --- | --- | --- |
| Know the method | 6 | |
| First Block | 8 | Trainer |
| Second Block | 9 | Trainer |
| CMLL (top corners) | 6 | All 42 cases, trainer |
| Last Six Edges | 8 | Trainer |
| Whole solves | | Example solve, guided solve, timer, solve splitter |

**The block trainers** let you choose how many moves from solved the block should be, or take cases the way real
scrambles fall. They show what is built and exactly how many moves remain after every turn, give single hints, and list
every shortest solution next to the step-by-step route from the lessons. The Second Block has drills for the last pair,
and the First Block can be planned together with the next edge.

**The corner trainer** has five drills, from naming the yellow pattern to solving any of the 42 cases in one look. It
times you and brings back what you miss.

**The last-six-edges trainer** drills each of the three parts alone or together, and can light up the edges that are
the wrong way round.

**Whole solves:** any scramble solved and explained; a solve you do yourself with help on request; a timer for your
real cube with a split for each step; and a splitter that takes a written solve apart.

Progress is kept in this browser only.

### Keyboard

| Turn | Key | Turn | Key |
| --- | --- | --- | --- |
| R / R' | I / K | U / U' | J / F |
| L / L' | D / E | F / F' | H / G |
| D / D' | S / L | B / B' | W / O |
| r / r' | U / M | M / M' | 5 or 6 / X or . |
| x / x' | T or Y / B or N | y / y' | ; / A |
| l / l' | V / R | z / z' | P / Q |

In every trainer: Backspace undoes, Esc starts over, Space gives a new case. In the timer, Space starts, splits and
stops.

## How it works

- The 3D cube, move handling and scrambles come from [cubing.js](https://github.com/cubing/cubing.js).
- The First Block has 5,322,240 possible positions. A background worker searches all of them once (about half a
  second) and stores how far each is from solved, so every solution and every "moves to go" count is exact. The Second
  Block (1,088,640 positions) and the Last Six Edges (184,320) work the same way.
- Every worked example in the lessons is replayed by a test that checks what its explanation claims.

## Documents

- [docs/RESEARCH.md](docs/RESEARCH.md): the research behind the course, covering the whole method.
- [docs/ROADMAP.md](docs/ROADMAP.md): what is built, where it differs from the plan, and what is still open.

## Credits

- [Onionhoney's Roux trainers](https://github.com/onionhoney/roux-trainers), the model for the trainer: difficulty
  by distance from solved, block-only scrambles, ranking solutions by ease of turning, and the keyboard layout.
- *Frameworks: a structured approach to blocks*, the source of the frameworks idea and its practice benchmarks.
- [cubing.js](https://github.com/cubing/cubing.js) for the cube itself.
- [SpeedCubeDB](https://speedcubedb.com/a/3x3/CMLL) for the corner cases: names, viewing angles and sequences.
- Gilles Roux, who published the method in 2003.

## Stack

Vite, React, TypeScript, Tailwind CSS, cubing.js, Vitest.
