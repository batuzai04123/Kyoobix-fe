# Kyoobix

[![A cube with both Roux blocks and the top corners solved, and the words: Learn the Roux method. Free lessons and trainers, with a cube that you can turn.](public/share-2.png)](https://kyoobix.app)

**Open the app: [kyoobix.app](https://kyoobix.app)**

Kyoobix is a free Roux trainer: a self-study course for the Roux method of solving the Rubik's cube, with a cube you can
turn in the browser. The method is taught one step at a time, from the first turn to whole solves: 38 lessons and 9 tools.
The lessons of each step are together on one page.

The cube is always held the same way: **yellow on top, green in front, red on the left.** Pieces that do not matter
for the step being taught are grey.

![A lesson in the app. The cube makes four turns, R' D R B', and finishes the First Block. Next to it, each turn has a short reason.](docs/pictures/lesson-player.gif)

*From the lesson [Use fewer moves](https://kyoobix.app/first-block#frameworks): every turn has a reason, and you can play it on the cube.*

## Run it

You need Node.js 22.12 or newer.

```sh
git clone https://github.com/batuzai04123/Kyoobix-fe.git
cd Kyoobix-fe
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
| `npm run pdf` | Build, then make the PDF and the pictures of the algorithm sheet again (needs Chrome). A test tells you when this is necessary |
| `npm run share` | Build, then make the pictures for shared links again (needs Chrome) |

The build writes one HTML file per page, with its text, title and description inside, so search engines and link previews
can read every page. `dist/` must be served from the root of a domain, by a server that answers `/cmll/trainer` with
`cmll/trainer.html`. Cloudflare does this by itself.

## What is in it

**About Roux.** What Roux is, why you might choose it, how it compares with CFOP, its strengths and weaknesses,
a glossary, and notation with a cube that responds to buttons and keys.

| Part | Lessons | Tools |
| --- | --- | --- |
| About Roux | 6 | |
| First Block | 8 | Trainer |
| Second Block | 9 | Trainer |
| CMLL (top corners) | 6 | All 42 cases, trainer |
| Last Six Edges | 8 | Trainer |
| Full solves | | Example solve, guided solve, timer, check a solve |

**Simple and Advanced.** The app starts in Simple mode: every trainer has a few levels and the help that a beginner needs.
Advanced mode shows all levels, settings and records. The switch is at the top of the menu. The trainers are described
here as they are in Advanced mode.

**The block trainers** let you choose how many moves from solved the block should be, or take cases the way real
scrambles fall. They show what is built and exactly how many moves remain after every turn, give single hints, and list
every shortest solution next to the step-by-step route from the lessons. The Second Block has drills for the last pair,
and the First Block can be planned together with the next edge. The First Block can also be planned first and then
turned from memory: its pieces turn grey with the first turn, and the cube can show the Second Block pieces instead.
"Help me plan" teaches the planning itself. It asks one question at a time, and every answer can be checked.

**The corner trainer** has five drills, from naming the yellow pattern to solving any of the 42 cases in one look. It
times you and brings back what you miss. A sixth drill, only in Advanced mode, is for the two-corner rule: two corners
show how to put the last pair of the Second Block in, so that the top corners are always an O, L or Pi case.

**The last-six-edges trainer** drills each of the three parts alone or together, and can light up the edges that are
the wrong way round.

**Whole solves:** any scramble solved and explained; a solve you do yourself with help on request; a timer for your
real cube with a split for each step; and a splitter that takes a written solve apart.

Progress is kept in this browser only.

**Counting visits:** the live site asks each visitor if it may count their visit with Google Analytics. Before a yes,
nothing is loaded from Google. The code is in `src/app/analytics.ts` and only works on kyoobix.app, so your own copy sends
nothing. If you publish your own copy and want to count visits, use your own IDs there.
Cloudflare also counts visits to the live site, without cookies. That is a setting at Cloudflare, not in this code.

### Phones and tablets

In the trainers the cube is fixed at the top of the screen, and everything else scrolls under it. On a phone held
sideways the cube is on the left and everything else on the right.

Swipe a layer on the cube to turn it, and swipe next to the cube to look around. **Two layers** makes wide turns such
as r. The turn buttons are hidden on touch screens; **Turn buttons: Show** brings them back.

The site is also an app (PWA). Open **Menu** and choose **Install app** (Chrome, Edge), or on an iPhone press
**Share**, then **Add to Home Screen**. After the first visit everything works without internet, including scrambles
and solutions. When a new version is live, the app asks before it switches to it.

To test this, use `npm run build` and `npm run preview`: the offline part is not active in `npm run dev`.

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
stops. In the First Block trainer, C shows the pieces again while they are hidden.

## How it works

- The 3D cube, move handling and scrambles come from [cubing.js](https://github.com/cubing/cubing.js).
- The First Block has 5,322,240 possible positions. A background worker searches all of them once (about half a
  second) and stores how far each is from solved, so every solution and every "moves to go" count is exact. The Second
  Block (1,088,640 positions) and the Last Six Edges (184,320) work the same way.
- Titles, descriptions and the sitemap come from `src/app/seo.ts`. `build/prerender.ts` puts them into the pages.
- Every worked example in the lessons is replayed by a test that checks what its explanation claims.

## Documents

- [docs/RESEARCH.md](docs/RESEARCH.md): the research behind the course, covering the whole method.
- [docs/ROADMAP.md](docs/ROADMAP.md): what is built, where it differs from the plan, and what is still open.

## Contributing

Mistakes, ideas and code are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Credits

Made by Nat M. The app shows these credits on its **About and credits** page (`src/pages/About.tsx`).

- [Gilles Roux](http://grrroux.free.fr/method/Intro.html), who created the method and published it in 2003. The link
  is his original website. It is old and only works with `http://`.
- [Onionhoney's Roux trainers](https://github.com/onionhoney/roux-trainers), the model for the trainer: difficulty
  by distance from solved, block-only scrambles, ranking solutions by ease of turning, and the keyboard layout.
- [cubing.js](https://github.com/cubing/cubing.js) for the cube itself.
- [SpeedCubeDB](https://speedcubedb.com/a/3x3/CMLL) for the corner cases: names, viewing angles and sequences.
- James Straughan's [CMLL prediction](https://sites.google.com/site/athefre/roux/cmll-prediction), for the idea behind the
  two-corner rule in `src/content/lastPair.ts`.

## Stack

Vite, React, TypeScript, Tailwind CSS, cubing.js, vite-plugin-pwa, Vitest.

## License

The code and the lessons are shared under the [MIT License](LICENSE): you may use, change and share them, also in paid
products, if you keep the copyright notice.

The license does not cover the work of other people. cubing.js uses the Mozilla Public License 2.0, the Rubik and
JetBrains Mono fonts use the SIL Open Font License, and the corner case data comes from SpeedCubeDB.
