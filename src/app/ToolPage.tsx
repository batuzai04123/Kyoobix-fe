import type { ReactNode } from 'react'
import { findPage } from './curriculum'

/** Frame for a tool that reads like a page: a heading and the body. The trainers have their own frame. */
export function ToolPage({ path, lead, children }: { path: string; lead: ReactNode; children: ReactNode }) {
  const page = findPage(path)
  if (!page) return null
  return (
    <article className="mx-auto max-w-[62rem]">
      <header className="prose">
        <p className="flex items-center gap-2 text-[0.88rem] font-medium text-ink-3">
          <span className="size-3 rounded-[3px]" style={{ background: page.section.color }} />
          {page.section.step ? `Step ${page.section.step}: ` : ''}
          {page.section.title}
        </p>
        <h1 className="!mt-3 text-[2rem] font-bold sm:text-[2.5rem] wide:text-[3rem]">{page.title}</h1>
        <p className="text-[1.18rem] leading-[1.5] text-ink-2">{lead}</p>
      </header>
      <div className="prose mt-8 [&>figure]:max-w-none">{children}</div>
    </article>
  )
}
