import { useStored } from './storage'

/** The lessons that the reader has marked as done, by their old addresses: see oldLessonPath. */
export const useDonePages = () => useStored<string[]>('done-pages', [])
