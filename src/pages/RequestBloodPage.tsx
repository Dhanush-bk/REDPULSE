import { motion } from 'framer-motion'
import {
  Activity,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hospital,
  MapPin,
  Send,
  ShieldAlert,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { useToast } from '../components/ui/ToastContext'
import { useAuth } from '../hooks/useAuth'
import { redpulseService } from '../services/redpulseService'
import type {
  BloodGroup,
  BloodRequest,
  RequestStatus,
  UrgencyLevel,
} from '../types'
import { BLOOD_GROUPS } from '../utils/bloodCompatibility'
import { cn } from '../utils/cn'

const STATUS_TONE: Record<RequestStatus, 'crimson' | 'emerald' | 'amber' | 'slate' | 'blue' | 'purple'> = {
  pending: 'amber',
  matching: 'crimson',
  matched: 'blue',
  'in-transit': 'purple',
  fulfilled: 'emerald',
  cancelled: 'slate',
}

interface RequestFormState {
  bloodGroup: BloodGroup
  unitsRequested: number
  hospital: string
  city: string
  pinCode: string
  urgency: UrgencyLevel
  requiredDate: string
  notes: string
}

const today = new Date().toISOString().slice(0, 10)

const initialRequestForm: RequestFormState = {
  bloodGroup: 'O+',
  unitsRequested: 2,
  hospital: '',
  city: '',
  pinCode: '',
  urgency: 'urgent',
  requiredDate: today,
  notes: '',
}

export function RequestBloodPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState<RequestFormState>(initialRequestForm)
  const [errors, setErrors] = useState<
    Partial<Record<keyof RequestFormState, string>>
  >({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requests, setRequests] = useState<BloodRequest[]>(() =>
    redpulseService.getRequests(),
  )
  const [createdRequest, setCreatedRequest] = useState<BloodRequest | null>(null)

  const myRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.requesterId === user?.id || r.requesterName === user?.name,
      ),
    [requests, user],
  )

  const update = <K extends keyof RequestFormState>(
    key: K,
    value: RequestFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!form.hospital.trim()) next.hospital = 'Hospital or blood bank is required.'
    if (!form.city.trim()) next.city = 'City is required.'
    if (!/^[0-9]{5,6}$/.test(form.pinCode.trim())) {
      next.pinCode = 'PIN code must be 5–6 digits.'
    }
    if (!form.requiredDate) next.requiredDate = 'Required date is required.'
    if (form.unitsRequested < 1 || form.unitsRequested > 10) {
      next.unitsRequested = 'Units must be between 1 and 10.'
    }
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }

    setIsSubmitting(true)
    window.setTimeout(() => {
      const created = redpulseService.createBloodRequest({
        requesterId: user?.id ?? 'usr-guest',
        requesterName: user?.name ?? 'Guest Requester (Demo)',
        bloodGroup: form.bloodGroup,
        unitsRequested: form.unitsRequested,
        hospital: form.hospital,
        city: form.city,
        pinCode: form.pinCode,
        urgency: form.urgency,
        requiredDate: form.requiredDate,
        notes: form.notes,
      })
      setRequests(redpulseService.getRequests())
      setCreatedRequest(created)
      setForm(initialRequestForm)
      setIsSubmitting(false)
      showToast('Blood request created and routed to the matching engine.', 'success')
    }, 600)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Badge tone="crimson">
            <ShieldAlert className="h-3.5 w-3.5" />
            Clinical Requester Portal
          </Badge>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
            Request Blood Units
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Submit a hospital-coordinated blood request. Critical requests are
            routed instantly to compatible verified donors and blood banks.
          </p>
        </div>
        <Badge tone="amber" className="self-start">
          Fictional Demo Data
        </Badge>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <GlassCard className="p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5 text-sm font-semibold text-white">
              <ClipboardList className="h-4 w-4 text-rose-400" />
              New Blood Request
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Blood Group <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) =>
                      update('bloodGroup', e.target.value as BloodGroup)
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                  >
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Units Requested <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={form.unitsRequested}
                    onChange={(e) =>
                      update('unitsRequested', Number(e.target.value))
                    }
                    className={inputClass(!!errors.unitsRequested)}
                  />
                  {errors.unitsRequested && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.unitsRequested}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Hospital / Blood Bank <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Hospital className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={form.hospital}
                    onChange={(e) => update('hospital', e.target.value)}
                    placeholder="Aster Horizon Medical Center"
                    className={cn(inputClass(!!errors.hospital), 'pl-10')}
                  />
                </div>
                {errors.hospital && (
                  <p className="mt-1 text-xs text-rose-400">{errors.hospital}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    City <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => update('city', e.target.value)}
                      placeholder="Bengaluru"
                      className={cn(inputClass(!!errors.city), 'pl-10')}
                    />
                  </div>
                  {errors.city && (
                    <p className="mt-1 text-xs text-rose-400">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    PIN Code <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pinCode}
                    onChange={(e) =>
                      update('pinCode', e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="560034"
                    className={inputClass(!!errors.pinCode)}
                  />
                  {errors.pinCode && (
                    <p className="mt-1 text-xs text-rose-400">{errors.pinCode}</p>
                  )}
                </div>
              </div>

              <fieldset>
                <legend className="block text-xs font-medium text-slate-300 mb-2">
                  Urgency <span className="text-rose-400">*</span>
                </legend>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { value: 'standard', label: 'Standard' },
                      { value: 'urgent', label: 'Urgent' },
                      { value: 'critical', label: 'Critical' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => update('urgency', opt.value)}
                      className={cn(
                        'rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                        form.urgency === opt.value
                          ? opt.value === 'critical'
                            ? 'border-rose-500 bg-rose-600 text-white'
                            : 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Required By <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="date"
                    min={today}
                    value={form.requiredDate}
                    onChange={(e) => update('requiredDate', e.target.value)}
                    className={cn(inputClass(!!errors.requiredDate), 'pl-10')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Clinical Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update('notes', e.target.value)}
                  placeholder="Ward, cross-match details, or coordination notes (no patient PII)."
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
              >
                {isSubmitting ? (
                  'Submitting Request…'
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Blood Request
                  </>
                )}
              </Button>
            </form>
          </GlassCard>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {createdRequest && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard className="border-emerald-500/30 bg-emerald-500/[0.06] space-y-3">
                <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  Request Created · {createdRequest.id.toUpperCase()}
                </div>
                <p className="text-xs text-slate-300">
                  {createdRequest.unitsRequested} unit(s) of{' '}
                  <strong className="text-white">{createdRequest.bloodGroup}</strong>{' '}
                  requested at {createdRequest.hospital}, {createdRequest.city}.
                </p>
                <Badge tone={STATUS_TONE[createdRequest.status]}>
                  {createdRequest.status.toUpperCase()}
                </Badge>
              </GlassCard>
            </motion.div>
          )}

          <GlassCard className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Activity className="h-4 w-4 text-rose-400" />
                My Request Tracker
              </div>
              <Badge tone="slate">{myRequests.length} total</Badge>
            </div>

            {myRequests.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                No requests yet. Submit your first clinical blood request using
                the form.
              </p>
            ) : (
              <div className="space-y-3">
                {myRequests.slice(0, 5).map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-400">
                        {req.id.toUpperCase()}
                      </span>
                      <Badge tone={STATUS_TONE[req.status]}>
                        {req.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-white">
                      {req.bloodGroup} · {req.unitsRequested} unit(s)
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Hospital className="h-3 w-3 text-rose-400" />
                      {req.hospital}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Needed {req.requiredDate}
                      </span>
                      <span
                        className={cn(
                          req.urgency === 'critical'
                            ? 'text-rose-400'
                            : 'text-slate-400',
                        )}
                      >
                        {req.urgency.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => navigate('/dashboard/requester')}
            >
              Open Full Requester Dashboard
            </Button>
          </GlassCard>

          <GlassCard className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Priority Routing Logic (Demo)
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex gap-2">
                <span className="text-rose-400">01</span>
                Critical requests enter matching mode instantly.
              </li>
              <li className="flex gap-2">
                <span className="text-rose-400">02</span>
                Compatible donors within the city/PIN cluster are alerted via
                encrypted relay.
              </li>
              <li className="flex gap-2">
                <span className="text-rose-400">03</span>
                Blood bank inventory is checked as a secondary source.
              </li>
            </ul>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

function inputClass(hasError: boolean) {
  return cn(
    'w-full rounded-xl border bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors',
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/15 focus:border-rose-500',
  )
}
