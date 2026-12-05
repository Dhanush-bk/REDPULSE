export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-rose-600/20" />
        <svg
          viewBox="0 0 36 36"
          className="relative h-10 w-10 animate-pulse"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 3.5C18 3.5 8 14.5 8 22C8 27.5228 12.4772 32 18 32C23.5228 32 28 27.5228 28 22C28 14.5 18 3.5 18 3.5Z"
            fill="url(#loader_drop)"
          />
          <defs>
            <linearGradient
              id="loader_drop"
              x1="18"
              y1="3.5"
              x2="18"
              y2="32"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FB7185" />
              <stop offset="0.55" stopColor="#E11D48" />
              <stop offset="1" stopColor="#881337" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-slate-400">
        Syncing network node…
      </p>
    </div>
  )
}
