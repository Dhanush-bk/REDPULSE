import { cn } from '../utils/cn'

interface RedPulseLogoProps {
  className?: string
  showWordmark?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function RedPulseLogo({
  className,
  showWordmark = true,
  size = 'md',
}: RedPulseLogoProps) {
  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  }

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'relative flex items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/20 via-rose-600/10 to-transparent border border-rose-500/30 shadow-[0_0_24px_-6px_rgba(225,29,72,0.5)]',
          iconSizes[size],
        )}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M18 3.5C18 3.5 8 14.5 8 22C8 27.5228 12.4772 32 18 32C23.5228 32 28 27.5228 28 22C28 14.5 18 3.5 18 3.5Z"
            fill="url(#rp_drop_grad)"
          />
          <path
            d="M10.5 21.5H14L16 17.5L19 25L21.5 20H25.5"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient
              id="rp_drop_grad"
              x1="18"
              y1="3.5"
              x2="18"
              y2="32"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FB7185" />
              <stop offset="0.5" stopColor="#E11D48" />
              <stop offset="1" stopColor="#881337" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-base sm:text-lg font-bold tracking-wider text-white">
            RED<span className="text-rose-500">PULSE</span>
          </span>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400">
            BioNetwork
          </span>
        </div>
      )}
    </div>
  )
}
