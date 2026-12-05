import { Link } from 'react-router-dom'
import { ArrowLeft, Droplets } from 'lucide-react'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-500/30">
        <Droplets className="h-8 w-8 text-rose-400" />
      </div>
      <p className="font-mono text-sm text-rose-400">404 · NODE NOT FOUND</p>
      <h1 className="font-display text-3xl font-bold text-white">
        This route is not in the network
      </h1>
      <p className="text-sm text-slate-400">
        The page you requested does not exist. Return to the REDPULSE home node
        to continue.
      </p>
      <Link to="/" className="inline-block">
        <Button variant="primary">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>
      </Link>
    </div>
  )
}
