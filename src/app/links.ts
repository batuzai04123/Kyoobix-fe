import { version } from '../../package.json'

export const REPO = 'https://github.com/batuzai04123/Kyoobix-fe'

/** Opens a new message on GitHub that already says which page and version it is about. */
export function feedbackLink(path: string): string {
  const body = `Page: ${path}\nVersion: ${version}\n\nWhat is confusing, wrong or missing?\n\n`
  return `${REPO}/issues/new?${new URLSearchParams({ title: 'Feedback: ', body })}`
}
