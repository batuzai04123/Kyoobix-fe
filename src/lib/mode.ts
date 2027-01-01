import { useStored } from './storage'

/**
 * How much the app shows. Simple has only what a new solver needs: a few
 * levels, one way to get help, and no settings. Advanced has everything.
 */
export type Mode = 'simple' | 'advanced'

export const useMode = () => useStored<Mode>('mode', 'simple')

export const useSimple = () => useMode()[0] === 'simple'
