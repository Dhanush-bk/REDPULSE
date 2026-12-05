import { ShieldCheck, Lock, Radio } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RedPulseLogo } from '../../assets/RedPulseLogo'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#040406] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1 space-y-4">
            <RedPulseLogo size="md" />
            <p className="text-sm text-slate-400 leading-relaxed">
              Precision blood coordination network connecting verified donors,
              clinical requesters, and blood banks with privacy-first relay.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>Demo Mode · Fictional Data</span>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/find-blood" className="hover:text-rose-400 transition-colors">
                  Find Blood Donors
                </Link>
              </li>
              <li>
                <Link to="/become-donor" className="hover:text-rose-400 transition-colors">
                  Become a Donor
                </Link>
              </li>
              <li>
                <Link to="/request-blood" className="hover:text-rose-400 transition-colors">
                  Request Blood
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-rose-400 transition-colors">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link
                  to="/dashboard/donor"
                  className="hover:text-rose-400 transition-colors"
                >
                  Donor Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/requester"
                  className="hover:text-rose-400 transition-colors"
                >
                  Requester Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/admin"
                  className="hover:text-rose-400 transition-colors"
                >
                  Admin & Clinical Ops
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Trust & Privacy
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Lock className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  Phone numbers & home addresses are never exposed in public
                  search.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Verified blood banks & clinical coordinators oversee matching.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {CURRENT_YEAR} REDPULSE BioNetwork. Frontend prototype
            with fictional demo data.
          </p>
          <p>
            For real medical emergencies, always contact your local emergency
            hospital services immediately.
          </p>
        </div>
      </div>
    </footer>
  )
}
