import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

type BadgeTone =
  | 'crimson'
  | 'emerald'
  | 'amber'
  | 'slate'
  | 'blue'
  | 'purple'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

export function Badge({ children, tone = 'slate', className }: BadgeProps) {
  const tones: Record<BadgeTone, string> = {
    crimson: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    slate: 'bg-white/[0.06] text-slate-300 border-white/10',
    blue: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    purple: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
