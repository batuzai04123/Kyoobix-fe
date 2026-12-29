import { describe, expect, it } from 'vitest'
import { version } from '../../package.json'
import { feedbackLink } from './links'

describe('the feedback link', () => {
  it('opens a new message in our project, and says the page and the version', () => {
    const url = new URL(feedbackLink('/cmll/trainer'))
    expect(url.origin + url.pathname).toBe('https://github.com/batuzai04123/Kyoobix-fe/issues/new')
    expect(url.searchParams.get('body')).toContain(`Page: /cmll/trainer\nVersion: ${version}\n`)
  })

  it('cannot be changed by a strange address', () => {
    const url = new URL(feedbackLink('/x&title=hello#part?labels=a'))
    expect([...url.searchParams.keys()]).toEqual(['title', 'body'])
    expect(url.searchParams.get('title')).toBe('Feedback: ')
    expect(url.hash).toBe('')
  })
})
