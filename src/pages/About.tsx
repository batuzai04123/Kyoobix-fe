import type { ReactNode } from 'react'

const REPO = 'https://github.com/batuzai04123/Kyoobix-fe'

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

/** Who made the app, and whose work it uses. Keep in step with the credits in README.md. */
export default function About() {
  return (
    <article className="prose mx-auto max-w-[62rem]">
      <h1 className="text-[2rem] font-bold sm:text-[2.5rem] wide:text-[3rem]">About and credits</h1>
      <p className="text-[1.18rem] leading-[1.5] text-ink-2">
        Roux Trainer is a free course for learning the Roux method. It has lessons, trainers and a cube that you can turn on
        the screen.
      </p>

      <h2>Who made it</h2>
      <p>
        Roux Trainer was made by <strong>Nat M</strong>. The code of this project is on GitHub:{' '}
        <Out href={REPO}>batuzai04123/Kyoobix-fe</Out>.
      </p>

      <h2>Sources</h2>
      <p>This app uses ideas and information from other people. Thank you to all of them.</p>
      <ul>
        <li>
          <strong>Onionhoney</strong> made the <Out href="https://onionhoney.github.io/roux-trainers/">Roux trainers</Out> that
          gave us the idea for our trainers. We also choose the level by the number of moves left, put easy solutions first,
          and use the same keyboard keys. Their code is{' '}
          <Out href="https://github.com/onionhoney/roux-trainers">on GitHub</Out>.
        </li>
        <li>
          <strong>SpeedCubeDB</strong> has a <Out href="https://speedcubedb.com/a/3x3/CMLL">list of CMLL cases</Out>. The case
          names, the viewing angles and the algorithms in our CMLL pages come from there.
        </li>
        <li>
          <strong>
            <em>Frameworks: a structured approach to blocks</em>
          </strong>{' '}
          is a guide to the First Block. Our lesson about frameworks and the goals in our practice plan come from it.
        </li>
        <li>
          <strong>Gilles Roux</strong> created the Roux method and published it in 2003.
        </li>
      </ul>

      <h2>Software</h2>
      <ul>
        <li>
          <Out href="https://github.com/cubing/cubing.js">cubing.js</Out> draws the 3D cube, turns it and makes the scrambles for
          full solves. It is free to use, with the{' '}
          <Out href="https://github.com/cubing/cubing.js/blob/main/LICENSE-MPL.md">Mozilla Public License</Out>.
        </li>
        <li>
          The letters are <Out href="https://fonts.google.com/specimen/Rubik">Rubik</Out> and{' '}
          <Out href="https://fonts.google.com/specimen/JetBrains+Mono">JetBrains Mono</Out>. Both fonts are free to use (SIL Open
          Font License).
        </li>
      </ul>

      <p className="!mt-10 text-[0.92rem] text-ink-3">
        The people and projects on this page did not make or check this app. If you find a mistake here, it is ours.
      </p>
    </article>
  )
}
