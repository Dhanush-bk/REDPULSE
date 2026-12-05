import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hospital,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/ToastContext'
import { useAuth } from '../hooks/useAuth'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { redpulseService } from '../services/redpulseService'
import type {
  BloodGroup,
  BloodRequest,
  RequestStatus,
  UrgencyLevel,
} from '../types'
import { BLOOD_GROUPS } from '../utils/bloodCompatibility'

const STATUS_TONE: Record<
  RequestStatus,
  'crimson' | 'emerald' | 'amber' | 'slate' | 'blue' | 'purple'
> = {
  pending: 'amber',
  matching: 'crimson',
  matched: 'blue',
  'in-transit': 'purple',
  fulfilled: 'emerald',
  cancelled: 'slate',
}

const STATUS_ORDER: RequestStatus[] = [
  'pending',
  'matching',
  'matched',
  'in-transit',
  'fulfilled',
]

const TODAY_ISO = new Date().toISOString().slice(0, 10)

export function RequesterDashboardPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [requests, setRequests] = useState<BloodRequest[]>(() =>
    redpulseService.getRequests(),
  )
  const [filter, setFilter] = useState<'all' | RequestStatus>('all')
  const [createOpen, setCreateOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<BloodRequest | null>(null)

  const [form, setForm] = useState({
    bloodGroup: 'O+' as BloodGroup,
    unitsRequested: 2,
    hospital: '',
    city: user?.city ?? '',
    pinCode: '',
    urgency: 'urgent' as UrgencyLevel,
    requiredDate: TODAY_ISO,
    notes: '',
  })

  const myRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.requesterId === user?.id || r.requesterName === user?.name,
      ),
    [requests, user],
  )

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? myRequests
        : myRequests.filter((r) => r.status === filter),
    [filter, myRequests],
  )

  const stats = useMemo(
    () => ({
      active: myRequests.filter((r) =>
        ['pending', 'matching', 'matched', 'in-transit'].includes(r.status),
      ).length,
      fulfilled: myRequests.filter((r) => r.status === 'fulfilled').length,
      units: myRequests.reduce((sum, r) => sum + r.unitsRequested, 0),
    }),
    [myRequests],
  )

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (!form.hospital.trim() || !form.city.trim() || !/^\d{5,6}$/.test(form.pinCode)) {
      showToast('Complete hospital, city, and a valid PIN code.', 'error')
      return
    }
    redpulseService.createBloodRequest({
      requesterId: user?.id ?? 'usr-guest',
      requesterName: user?.name ?? 'Demo Requester',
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
    setCreateOpen(false)
    setForm((prev) => ({
      ...prev,
      hospital: '',
      pinCode: '',
      notes: '',
    }))
    showToast('Request created and entered the matching queue.', 'success')
  }

  const advanceStatus = (req: BloodRequest) => {
    const idx = STATUS_ORDER.indexOf(req.status)
    const next = STATUS_ORDER[Math.min(idx + 1, STATUS_ORDER.length - 1)]
    if (next === req.status) {
      showToast('Request is already fulfilled.', 'info')
      return
    }
    redpulseService.updateRequestStatus(req.id, next)
    setRequests(redpulseService.getRequests())
    showToast(`Request ${req.id.toUpperCase()} advanced to ${next.toUpperCase()}.`, 'success')
  }

  const cancelRequest = () => {
    if (!cancelTarget) return
    redpulseService.updateRequestStatus(cancelTarget.id, 'cancelled')
    setRequests(redpulseService.getRequests())
    showToast(`Request ${cancelTarget.id.toUpperCase()} cancelled.`, 'info')
    setCancelTarget(null)
  }

  return (
    <DashboardLayout
      title="Requester Dashboard"
      subtitle="Create hospital blood requests, track matching status, and manage history."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Active Requests', value: stats.active, icon: Activity, tone: 'text-rose-400' },
          { label: 'Fulfilled Requests', value: stats.fulfilled, icon: CheckCircle2, tone: 'text-emerald-400' },
          { label: 'Units Requested', value: stats.units, icon: TrendingUp, tone: 'text-sky-400' },
        ].map((s) => {
          const Icon = s.icon
          return (
            <GlassCard key={s.label} className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">{s.label}</p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {s.value}
                </p>
              </div>
              <Icon className={`h-7 w-7 ${s.tone}`} />
            </GlassCard>
          )
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'pending', 'matching', 'matched', 'fulfilled', 'cancelled'] as const).map(
            (f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer border ${
                  filter === f
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                {f}
              </button>
            ),
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate('/request-blood')}>
            <ClipboardList className="h-4 w-4" />
            Full Request Form
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Quick Request
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <GlassCard className="text-center py-12 space-y-3">
            <Search className="h-8 w-8 text-slate-500 mx-auto" />
            <p className="font-medium text-white">No requests in this view</p>
            <p className="text-xs text-slate-400">
              Create a new blood request or change your filter.
            </p>
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Request
            </Button>
          </GlassCard>
        ) : (
          filtered.map((req) => {
            const stageIdx = STATUS_ORDER.indexOf(req.status)
            return (
              <GlassCard key={req.id} hover className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-slate-400">
                        {req.id.toUpperCase()}
                      </span>
                      <Badge tone={STATUS_TONE[req.status]}>
                        {req.status.toUpperCase()}
                      </Badge>
                      <Badge tone={req.urgency === 'critical' ? 'crimson' : req.urgency === 'urgent' ? 'amber' : 'slate'}>
                        {req.urgency.toUpperCase()}
                      </Badge>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                      <Hospital className="h-4 w-4 text-rose-400" />
                      {req.hospital}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {req.city} · PIN {req.pinCode} · Needed by {req.requiredDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:text-right">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-600/20 border border-rose-500/40 font-display text-lg font-bold text-rose-300">
                      {req.bloodGroup}
                    </div>
                    <div>
                      <p className="text-sm text-white">{req.unitsRequested} unit(s)</p>
                      <p className="text-xs text-slate-400">
                        {req.matchedDonorsCount} donors matched
                      </p>
                    </div>
                  </div>
                </div>

                {req.notes && (
                  <p className="text-xs text-slate-400 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                    {req.notes}
                  </p>
                )}

                {req.status !== 'cancelled' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      {STATUS_ORDER.map((stage, i) => (
                        <div key={stage} className="flex items-center gap-1.5 flex-1">
                          <div
                            className={`h-2 w-2 rounded-full ${
                              i <= stageIdx ? 'bg-rose-500' : 'bg-white/15'
                            }`}
                          />
                          <span
                            className={`text-[10px] capitalize hidden sm:inline ${
                              i <= stageIdx ? 'text-rose-300' : 'text-slate-500'
                            }`}
                          >
                            {stage.replace('-', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all"
                        style={{
                          width: `${((stageIdx + 1) / STATUS_ORDER.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                  <span className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    Created {new Date(req.createdAt).toLocaleString()}
                  </span>
                  <div className="flex gap-2">
                    {req.status !== 'fulfilled' && req.status !== 'cancelled' && (
                      <>
                        <Button variant="primary" size="sm" onClick={() => advanceStatus(req)}>
                          Advance Status
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCancelTarget(req)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      </>
                    )}
                    {req.status === 'fulfilled' && (
                      <Badge tone="emerald">
                        <CheckCircle2 className="h-3 w-3" />
                        Completed
                      </Badge>
                    )}
                  </div>
                </div>
              </GlassCard>
            )
          })
        )}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Quick Blood Request"
        subtitle="Requests route to compatible verified donors and blood banks."
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Blood Group
              </label>
              <select
                value={form.bloodGroup}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bloodGroup: e.target.value as BloodGroup }))
                }
                className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              >
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Units
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.unitsRequested}
                onChange={(e) =>
                  setForm((p) => ({ ...p, unitsRequested: Number(e.target.value) }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Hospital / Blood Bank
              </label>
              <input
                type="text"
                value={form.hospital}
                onChange={(e) => setForm((p) => ({ ...p, hospital: e.target.value }))}
                placeholder="Aster Horizon Medical Center"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                PIN Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, pinCode: e.target.value.replace(/\D/g, '') }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Urgency
              </label>
              <select
                value={form.urgency}
                onChange={(e) =>
                  setForm((p) => ({ ...p, urgency: e.target.value as UrgencyLevel }))
                }
                className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="standard">Standard</option>
                <option value="urgent">Urgent</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Required Date
              </label>
              <input
                type="date"
                value={form.requiredDate}
                onChange={(e) => setForm((p) => ({ ...p, requiredDate: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Clinical coordination notes (no patient PII)"
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Request
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Blood Request"
        subtitle="This action updates the request status to cancelled."
        maxWidth="sm"
      >
        <p className="text-sm text-slate-300 mb-5">
          Cancel request{' '}
          <strong className="text-white">{cancelTarget?.id.toUpperCase()}</strong>{' '}
          for {cancelTarget?.unitsRequested} unit(s) of {cancelTarget?.bloodGroup}?
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setCancelTarget(null)}>
            Keep Request
          </Button>
          <Button variant="danger" onClick={cancelRequest}>
            Confirm Cancellation
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
