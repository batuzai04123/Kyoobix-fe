import type { ReactNode } from 'react'
import { version } from '../../package.json'
import { ABOUT } from '../app/curriculum'
import { REPO, feedbackLink } from '../app/links'
import { VisitChoice } from '../app/VisitNotice'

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
        Kyoobix is a free course for learning the Roux method. It has lessons, trainers and a cube that you can turn on
        the screen.
      </p>

      <h2>Who made it</h2>
      <p>
        Kyoobix was made by <strong>Nat M</strong>. The code of this project is on GitHub:{' '}
        <Out href={REPO}>batuzai04123/Kyoobix-fe</Out>. It is free to use, with the MIT License.
      </p>
      <p>
        You are using version {version}. The list of <Out href={`${REPO}/releases`}>all versions</Out> says what is new in each
        one.
      </p>

      <h2>Send feedback</h2>
      <p>
        Is something confusing, wrong or missing? Do you have an idea? <Out href={feedbackLink(ABOUT.path)}>Tell us on GitHub</Out>.
        You need a free GitHub account for this, and everybody can read your message. The same link is at the end of every page.
      </p>

      <h2>Your privacy</h2>
      <p>
        You do not need an account. Your progress, times and scrambles are saved only in your browser. We cannot see them.
      </p>
      <p>
        If you say yes, we count your visits with Google Analytics. It tells us which pages people open, how they use them, which
        country or city they are in, and what kind of device and browser they have. It saves cookies in your browser. We do not
        use it for ads. Google explains{' '}
        <Out href="https://policies.google.com/technologies/partner-sites">how it uses this information</Out>.
      </p>
      <p>If you say no, or do not answer, nothing is sent to Google. You can change your answer here at any time.</p>
      <VisitChoice />
      <p>
        This website runs on the servers of a company called Cloudflare. Cloudflare also counts visits, for all visitors: which
        pages they open and how fast the pages load. It does this without cookies, and your answer above does not change it. You
        can read more about <Out href="https://www.cloudflare.com/web-analytics/">how Cloudflare counts visits</Out>. Cloudflare
        also saves cookies that help to protect the website from bots.
      </p>

      <h2>Sources</h2>
      <p>This app uses ideas and information from other people. Thank you to all of them.</p>
      <ul>
        <li>
          <strong>Gilles Roux</strong> created the method that this app teaches, and published it in 2003. You can still read
          about it on <Out href="http://grrroux.free.fr/method/Intro.html">his original website</Out>. The website is old, so
          your browser may say that it is not secure.
        </li>
        <li>
          <strong>Onionhoney</strong> made the <Out href="https://onionhoney.github.io/roux-trainers/">Roux trainers</Out> that
          gave us the idea for our trainers. We also choose the level by the number of moves left, put easy solutions first,
          and use the same keyboard keys. Their project is also{' '}
          <Out href="https://github.com/onionhoney/roux-trainers">on GitHub</Out>.
        </li>
        <li>
          <strong>SpeedCubeDB</strong> has a <Out href="https://speedcubedb.com/a/3x3/CMLL">list of CMLL cases</Out>. The case
          names, the viewing angles and the algorithms in our CMLL pages come from there.
        </li>
        <li>
          <strong>James Straughan</strong> wrote about{' '}
          <Out href="https://sites.google.com/site/athefre/roux/cmll-prediction">CMLL prediction</Out>: how to follow the top
          corners while the last pair goes in. This gave us the idea for the exercise "Two corners, last pair" in the corner
          trainer.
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
