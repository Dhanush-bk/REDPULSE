import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-gradient-to-r from-rose-600 to-rose-700 text-white border border-rose-500/40 shadow-[0_8px_24px_-6px_rgba(225,29,72,0.55)] hover:from-rose-500 hover:to-rose-600',
    secondary:
      'bg-white/[0.07] text-white border border-white/15 hover:bg-white/[0.12] hover:border-white/25',
    outline:
      'bg-transparent text-rose-400 border border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300',
    ghost:
      'bg-transparent text-slate-300 border border-transparent hover:bg-white/[0.06] hover:text-white',
    danger:
      'bg-red-950/70 text-red-200 border border-red-500/40 hover:bg-red-900/80',
  }

  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-3.5 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-base rounded-xl gap-2.5',
  }

  return (
    <motion.button
      whileHover={disabled || isLoading ? undefined : { y: -1 }}
      whileTap={disabled || isLoading ? undefined : { scale: 0.98 }}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {isLoading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </motion.button>
  )
}
