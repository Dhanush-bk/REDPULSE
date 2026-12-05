import { Component, Suspense, lazy, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const LazyBloodDropScene = lazy(() => import('./BloodDropScene'))

interface ErrorBoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function LightweightFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute h-64 w-64 rounded-full bg-rose-600/20 blur-3xl" />
      <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-rose-500/25 bg-gradient-to-b from-rose-950/40 to-black/60 backdrop-blur-md">
        <svg
          viewBox="0 0 120 140"
          className="h-32 w-32 drop-shadow-[0_0_24px_rgba(225,29,72,0.65)]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M60 12C60 12 20 58 20 88C20 110.091 37.9086 128 60 128C82.0914 128 100 110.091 100 88C100 58 60 12 60 12Z"
            fill="url(#fallback_drop)"
          />
          <path
            d="M35 88H47L54 73L63 102L71 83H85"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient
              id="fallback_drop"
              x1="60"
              y1="12"
              x2="60"
              y2="128"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FB7185" />
              <stop offset="0.55" stopColor="#E11D48" />
              <stop offset="1" stopColor="#4C0519" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  )
}

export function BloodDropCanvas() {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return <LightweightFallback />
  }

  return (
    <CanvasErrorBoundary fallback={<LightweightFallback />}>
      <Suspense fallback={<LightweightFallback />}>
        <LazyBloodDropScene />
      </Suspense>
    </CanvasErrorBoundary>
  )
}
