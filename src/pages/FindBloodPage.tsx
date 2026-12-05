import {
  CheckCircle2,
  Clock,
  Filter,
  Lock,
  MapPin,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/ToastContext'
import { useAuth } from '../hooks/useAuth'
import { redpulseService } from '../services/redpulseService'
import type { BloodGroup, Donor, UrgencyLevel } from '../types'
import { BLOOD_GROUPS } from '../utils/bloodCompatibility'
import { cn } from '../utils/cn'

export function FindBloodPage() {
  const { user } = useAuth()
  const { showToast } = useToast()

  const [donors] = useState<Donor[]>(() => redpulseService.getPublicDonors())
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL')
  const [locationQuery, setLocationQuery] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'available' | 'standby'
  >('all')
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  // Contact request modal state
  const [contactTarget, setContactTarget] = useState<Donor | null>(null)
  const [requesterName, setRequesterName] = useState(user?.name ?? '')
  const [hospitalName, setHospitalName] = useState('')
  const [urgency, setUrgency] = useState<UrgencyLevel>('urgent')
  const [message, setMessage] = useState('')

  const filteredDonors = useMemo(() => {
    const q = locationQuery.trim().toLowerCase()
    return donors.filter((d) => {
      if (selectedGroup !== 'ALL' && d.bloodGroup !== selectedGroup) {
        return false
      }
      if (availabilityFilter !== 'all' && d.availability !== availabilityFilter) {
        return false
      }
      if (verifiedOnly && d.verificationStatus !== 'verified') {
        return false
      }
      if (q) {
        const cityMatch = d.city.toLowerCase().includes(q)
        const pinMatch = d.pinCodePrefix.toLowerCase().includes(q)
        if (!cityMatch && !pinMatch) return false
      }
      return d.availability !== 'unavailable'
    })
  }, [availabilityFilter, donors, locationQuery, selectedGroup, verifiedOnly])

  const handleSendContactRequest = (e: FormEvent) => {
    e.preventDefault()
    if (!contactTarget) return
    if (!requesterName.trim() || !hospitalName.trim() || !message.trim()) {
      showToast('Please complete all required relay fields.', 'error')
      return
    }
    redpulseService.createContactRequest({
      donorId: contactTarget.id,
      donorAlias: contactTarget.publicAlias,
      requesterName,
      hospitalName,
      bloodGroup: contactTarget.bloodGroup,
      urgency,
      message,
    })
    showToast(
      `Encrypted relay sent to ${contactTarget.publicAlias}. Donor phone & address remain protected.`,
      'success',
    )
    setContactTarget(null)
    setHospitalName('')
    setMessage('')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Badge tone="crimson">
            <Lock className="h-3.5 w-3.5" />
            <span>Privacy-Shielded Directory</span>
          </Badge>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
            Find Verified Blood Donors
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-2xl">
            Search compatible donors by blood group, city, or masked PIN prefix.
            Phone numbers and home addresses are never exposed publicly.
          </p>
        </div>
        <Badge tone="amber" className="self-start">
          Fictional Demo Directory
        </Badge>
      </div>

      {/* Filters */}
      <GlassCard className="space-y-5">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <Filter className="h-4 w-4 text-rose-400" />
          <span>Search & Compatibility Filters</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedGroup('ALL')}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer',
              selectedGroup === 'ALL'
                ? 'bg-rose-600 text-white border-rose-400'
                : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]',
            )}
          >
            All Groups
          </button>
          {BLOOD_GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGroup(g)}
              className={cn(
                'rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer',
                selectedGroup === g
                  ? 'bg-rose-600 text-white border-rose-400'
                  : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]',
              )}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-3 items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Search city or PIN prefix (e.g. Bengaluru, 560)..."
              className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <select
            value={availabilityFilter}
            onChange={(e) =>
              setAvailabilityFilter(
                e.target.value as 'all' | 'available' | 'standby',
              )
            }
            aria-label="Filter by availability"
            className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
          >
            <option value="all">All Availability States</option>
            <option value="available">Available Now</option>
            <option value="standby">Emergency Standby</option>
          </select>

          <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-rose-600 rounded"
            />
            <span>Verified Donors Only</span>
          </label>
        </div>
      </GlassCard>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          Showing <strong className="text-white">{filteredDonors.length}</strong>{' '}
          matching donors
        </span>
        {(selectedGroup !== 'ALL' ||
          locationQuery ||
          availabilityFilter !== 'all' ||
          verifiedOnly) && (
          <button
            type="button"
            onClick={() => {
              setSelectedGroup('ALL')
              setLocationQuery('')
              setAvailabilityFilter('all')
              setVerifiedOnly(false)
            }}
            className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Donor Cards */}
      {filteredDonors.length === 0 ? (
        <GlassCard className="text-center py-14 space-y-3">
          <p className="font-display text-lg font-semibold text-white">
            No matching donors found
          </p>
          <p className="text-sm text-slate-400">
            Try clearing your city/PIN filter or selecting another blood group.
          </p>
        </GlassCard>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDonors.map((donor) => (
            <GlassCard
              key={donor.id}
              hover
              className="flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {donor.publicAlias}
                      </h3>
                      {donor.verificationStatus === 'verified' ? (
                        <span
                          title="Verified Donor"
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      ) : (
                        <Badge tone="amber">Pending Check</Badge>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-rose-400" />
                      <span>
                        {donor.city} · PIN {donor.pinCodePrefix}
                      </span>
                    </p>
                  </div>

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-600/20 border border-rose-500/40 font-display text-lg font-bold text-rose-300">
                    {donor.bloodGroup}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge
                    tone={donor.availability === 'available' ? 'emerald' : 'blue'}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {donor.availability === 'available'
                      ? 'Available Now'
                      : 'Emergency Standby'}
                  </Badge>
                  <Badge tone="slate">
                    {donor.donationsCount} Donations
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Last Donated</span>
                    <span className="text-slate-200 font-mono">
                      {donor.lastDonatedAt}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Response Rate</span>
                    <span className="text-emerald-300 font-mono flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {donor.responseRatePercent}%
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setContactTarget(donor)}
              >
                <Send className="h-4 w-4" />
                <span>Secure Contact Request</span>
              </Button>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Secure Contact Request Modal */}
      <Modal
        open={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        title="Encrypted Relay Contact Request"
        subtitle={
          contactTarget
            ? `Sending relay to ${contactTarget.publicAlias} (${contactTarget.bloodGroup}) in ${contactTarget.city}`
            : undefined
        }
      >
        <form onSubmit={handleSendContactRequest} className="space-y-4">
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-200 flex items-start gap-2.5">
            <Lock className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Your request is routed through REDPULSE’s encrypted relay. Donor
              phone numbers and addresses remain private unless the donor
              accepts.
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Requester / Coordinator Name
              </label>
              <input
                type="text"
                required
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="e.g., Dr. Ananya Rao"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Urgency Level
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="standard">Standard</option>
                <option value="urgent">Urgent</option>
                <option value="critical">Critical Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Hospital / Blood Bank Name
            </label>
            <input
              type="text"
              required
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="e.g., Aster Horizon Medical Center"
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Clinical Note (No sensitive patient PII)
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Specify units needed, blood bank desk, and preferred arrival window..."
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setContactTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send Encrypted Relay
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
