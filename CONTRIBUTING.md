# How to contribute

Thank you for helping with Kyoobix. You can help even if you do not write code.

## Report a mistake or share an idea

Open an [issue](https://github.com/batuzai04123/Kyoobix-fe/issues) and tell us:

- the page you were on
- what you did, what you expected, and what happened
- the scramble and the moves, if it is about a solve
- your phone or computer, and your browser

A screenshot helps a lot.

If it is a security problem, do not open an issue. Read [SECURITY.md](SECURITY.md) instead.

## Change the code

For a big change, open an issue first, so we can agree on the idea before you start.

1. Fork the repository and clone your fork.
2. Make a new branch from `main`:

   ```sh
   git switch -c fix-cmll-names
   ```

3. Install and start the app. You need Node.js 22.12 or newer.

   ```sh
   npm install
   npm run dev
   ```

4. Make your change. Keep it to one subject.
5. Check it. All three commands must finish without errors:

   ```sh
   npm run build
   npx vitest run
   npm run lint
   ```

6. Open a pull request into `main`. Say what you changed and how you tested it. Add a screenshot if the page looks
   different.

Never push straight to `main`. Everything that is merged into `main` goes live on [kyoobix.app](https://kyoobix.app).

## Rules for the content

**Use simple English.** Many readers are not native speakers. Write short sentences with common words, and explain a
cube word the first time you use it.

**Hold the cube the same way everywhere:** yellow on top, green in front, red on the left.

**Test every example.** The worked examples and the corner cases are in `src/content/`. A test plays the moves and
checks that they do what the text says. If you add an example, add it there.

**Name your sources.** If you use an idea or a list of algorithms from another person, add them to the credits in
`src/pages/About.tsx` and `README.md`. Do not copy code or text unless its license allows it.

## Rules for the pages

- Try your change on a small phone (360 pixels wide) and on a computer.
- Buttons must be easy to press with a finger.
- Everything must also work without internet after the first visit.

## Add a lesson

All lessons of a step are on one long page, such as [/first-block](https://kyoobix.app/first-block).

1. Write the lesson in `src/pages/`, in the file of its step. Use `<Lesson>` around it and `<Sub>` for the smaller
   headings. The "On this page" list finds these headings by itself.
2. Add it to its step in `src/app/curriculum.ts`. Use `later: true` if a beginner does not need it yet.
3. Add it to the list in `src/pages/lessons.ts`. A test tells you if one of the lists is not complete.

To link to a lesson, use the address of the page and the id of the lesson, such as `/first-block#inspection`. Do not
change the id later, because people save and share these links.

## Add a page

1. Write the page in `src/pages/`.
2. Add it to `src/app/curriculum.ts`. The menu and the home page use this list.
3. Add it to the list in `src/App.tsx`.
4. Write its title and description for search engines in `src/app/seo.ts`. A test tells you if they are missing or too long.
5. Add it to `NEW_PAGES` in `public/sw-upgrade.js`, so that people with an older saved version can open it too.

## Simple and Advanced

The app starts in Simple mode. It shows only what a beginner needs. If you add a setting to a trainer, show it only in
Advanced mode, unless nobody can learn the step without it. `useSimple()` in `src/lib/mode.ts` tells you the mode.

[docs/ROADMAP.md](docs/ROADMAP.md) explains how the code is arranged and what is still open.

## Make a release

A release gives a version number to the app and tells people what is new. The live site does not wait for a release:
it changes with every merge into `main`. So make a release when there is something worth telling, not after every merge.

Choose the next number:

| What changed | Example | Next number |
| --- | --- | --- |
| Only small fixes | A wrong move or a typo | 0.1.0 → 0.1.1 |
| Something new | A new trainer or lesson | 0.1.1 → 0.2.0 |
| The app is complete and stable | | 1.0.0 |

Then:

1. On a new branch, change the number. This updates `package.json` and `package-lock.json`, and the "About and credits"
   page shows it.

   ```sh
   npm version 0.1.1 --no-git-tag-version
   ```

2. Open a pull request and merge it.
3. On GitHub, open **Releases** and **Draft a new release**. Make a new tag on `main` with a `v` in front, such as `v0.1.1`.
4. Write in simple English what is new for the people who use the app, and publish it.

## Tell search engines about a change

Bing and some other search engines (not Google) can hear about a new or changed page right away, with
[IndexNow](https://www.indexnow.org). Wait until the change is live, and then name the pages:

```sh
npm run indexnow /about /basics
```

Only send pages whose text is new or different. `npm run indexnow all` sends every page. Use it only after a change to the
whole site.

## License of your work

When you send a pull request, you agree that your work is shared under the [MIT License](LICENSE) of this project.
