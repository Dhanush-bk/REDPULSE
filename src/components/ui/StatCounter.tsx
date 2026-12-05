import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface StatCounterProps {
  value: number
  suffix?: string
  durationMs?: number
}

export function StatCounter({
  value,
  suffix = '',
  durationMs = 1200,
}: StatCounterProps) {
  const reduced = useReducedMotion()
  const [animatedValue, setAnimatedValue] = useState(0)
  const displayValue = reduced ? value : animatedValue
  const hasAnimated = useRef(false)
  const elRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    if (reduced) return
    const el = elRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          const start = performance.now()
          const tick = (now: number) => {
            const elapsed = now - start
            const progress = Math.min(elapsed / durationMs, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setAnimatedValue(Math.round(value * eased))
            if (progress < 1) {
              requestAnimationFrame(tick)
            }
          }
          requestAnimationFrame(tick)
        }
      },
      { threshold: 0.25 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [durationMs, reduced, value])

  return (
    <span ref={elRef}>
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  )
}
