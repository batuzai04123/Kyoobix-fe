import { useEffect, useRef, useState } from 'react'

/**
 * True from the moment an element comes close to the screen. The page of a
 * step has up to 15 cubes, and each one costs time and memory, so a cube is
 * made only when the reader is nearly there.
 */
export function useNear<T extends HTMLElement>() {
  const box = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (near || !box.current) return
    const watch = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && setNear(true), { rootMargin: '75% 0px' })
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [near])
  return [box, near] as const
}
