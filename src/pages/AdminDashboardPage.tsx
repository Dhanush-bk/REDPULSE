import {
  Activity,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Droplets,
  HeartHandshake,
  Plus,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/ToastContext'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { redpulseService } from '../services/redpulseService'
import type {
  BloodRequest,
  DonationCamp,
  Donor,
  UserAccount,
  UserRole,
} from '../types'
import { BLOOD_GROUPS } from '../utils/bloodCompatibility'
import { cn } from '../utils/cn'

type AdminTab =
  | 'overview'
  | 'donors'
  | 'requests'
  | 'verifications'
  | 'banks'
  | 'camps'
  | 'users'

const TODAY_ISO = new Date().toISOString().slice(0, 10)

const TABS: { id: AdminTab; label: string; icon: typeof Users }[] = [
  { id: 'overview', label: 'Analytics', icon: BarChart3 },
  { id: 'donors', label: 'Donors', icon: Droplets },
  { id: 'requests', label: 'Requests', icon: Activity },
  { id: 'verifications', label: 'Verifications', icon: ShieldCheck },
  { id: 'banks', label: 'Blood Banks', icon: Building2 },
  { id: 'camps', label: 'Camps', icon: Calendar },
  { id: 'users', label: 'Users', icon: Users },
]

export function AdminDashboardPage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState<AdminTab>('overview')

  const [donors, setDonors] = useState<Donor[]>(() =>
    redpulseService.getAllDonorsForAdmin(),
  )
  const [requests, setRequests] = useState<BloodRequest[]>(() =>
    redpulseService.getRequests(),
  )
  const [banks, setBanks] = useState(() => redpulseService.getBloodBanks())
  const [camps, setCamps] = useState<DonationCamp[]>(() =>
    redpulseService.getCamps(),
  )
  const [users, setUsers] = useState<UserAccount[]>(() =>
    redpulseService.getUsers(),
  )

  const [bankModalOpen, setBankModalOpen] = useState(false)
  const [campModalOpen, setCampModalOpen] = useState(false)
  const [bankForm, setBankForm] = useState({
    name: '',
    city: '',
    pinCode: '',
    emergency24x7: true,
  })
  const [campForm, setCampForm] = useState({
    title: '',
    organizer: '',
    city: '',
    venue: '',
    date: TODAY_ISO,
    timeWindow: '09:00 AM – 04:00 PM',
    slotsTotal: 100,
  })

  const pendingVerifications = useMemo(
    () => donors.filter((d) => d.verificationStatus === 'pending'),
    [donors],
  )

  const activeRequests = useMemo(
    () =>
      requests.filter((r) =>
        ['pending', 'matching', 'matched', 'in-transit'].includes(r.status),
      ),
    [requests],
  )

  const analytics = useMemo(() => {
    const groupCounts = BLOOD_GROUPS.map((g) => ({
      group: g,
      count: donors.filter((d) => d.bloodGroup === g).length,
    }))
    const max = Math.max(...groupCounts.map((g) => g.count), 1)
    return {
      groupCounts,
      max,
      available: donors.filter((d) => d.availability === 'available').length,
      fulfilled: requests.filter((r) => r.status === 'fulfilled').length,
      units: requests.reduce((s, r) => s + r.unitsRequested, 0),
    }
  }, [donors, requests])

  const handleVerify = (donorId: string, status: 'verified' | 'rejected') => {
    redpulseService.updateDonorVerification(donorId, status)
    setDonors(redpulseService.getAllDonorsForAdmin())
    showToast(
      status === 'verified'
        ? 'Donor verification approved.'
        : 'Donor verification rejected.',
      status === 'verified' ? 'success' : 'info',
    )
  }

  const handleAddBank = (e: FormEvent) => {
    e.preventDefault()
    if (!bankForm.name.trim() || !bankForm.city.trim() || !/^\d{5,6}$/.test(bankForm.pinCode)) {
      showToast('Complete all blood bank fields with a valid PIN.', 'error')
      return
    }
    redpulseService.addBloodBank(bankForm)
    setBanks(redpulseService.getBloodBanks())
    setBankModalOpen(false)
    setBankForm({ name: '', city: '', pinCode: '', emergency24x7: true })
    showToast('Blood bank registered and marked verified.', 'success')
  }

  const handleAddCamp = (e: FormEvent) => {
    e.preventDefault()
    if (!campForm.title.trim() || !campForm.city.trim() || !campForm.venue.trim()) {
      showToast('Complete camp title, city, and venue.', 'error')
      return
    }
    redpulseService.createCamp(campForm)
    setCamps(redpulseService.getCamps())
    setCampModalOpen(false)
    setCampForm((p) => ({ ...p, title: '', organizer: '', city: '', venue: '' }))
    showToast('Donation camp created.', 'success')
  }

  return (
    <DashboardLayout
      title="Admin & Clinical Ops"
      subtitle="Verification queue, donor network, requests, blood banks, camps, and user management."
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                tab === t.id
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
              {t.id === 'verifications' && pendingVerifications.length > 0 && (
                <span className="ml-0.5 rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-black">
                  {pendingVerifications.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Registered Donors', value: donors.length, icon: Droplets, tone: 'text-rose-400' },
              { label: 'Active Requests', value: activeRequests.length, icon: Activity, tone: 'text-amber-400' },
              { label: 'Pending Verifications', value: pendingVerifications.length, icon: ShieldCheck, tone: 'text-sky-400' },
              { label: 'Blood Banks', value: banks.length, icon: Building2, tone: 'text-emerald-400' },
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
                  <Icon className={cn('h-7 w-7', s.tone)} />
                </GlassCard>
              )
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <GlassCard className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <BarChart3 className="h-4 w-4 text-rose-400" />
                  Donor Distribution by Blood Group
                </div>
                <Badge tone="amber">Demo Analytics</Badge>
              </div>
              <div className="space-y-2.5">
                {analytics.groupCounts.map((g) => (
                  <div key={g.group} className="flex items-center gap-3">
                    <span className="w-9 font-mono text-xs text-slate-300">
                      {g.group}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400"
                        style={{ width: `${(g.count / analytics.max) * 100}%` }}
                      />
                    </div>
                    <span className="w-6 text-right font-mono text-xs text-slate-400">
                      {g.count}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <HeartHandshake className="h-4 w-4 text-rose-400" />
                Network Health Snapshot
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Available Now', value: analytics.available, tone: 'text-emerald-300' },
                  { label: 'Fulfilled Requests', value: analytics.fulfilled, tone: 'text-sky-300' },
                  { label: 'Units in Requests', value: analytics.units, tone: 'text-rose-300' },
                  { label: 'Active Camps', value: camps.filter((c) => c.status !== 'completed').length, tone: 'text-amber-300' },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5"
                  >
                    <p className="text-[11px] text-slate-400">{s.label}</p>
                    <p className={cn('font-display text-2xl font-bold', s.tone)}>
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <p className="text-[11px] text-slate-400 mb-1.5">Verification Queue</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white">
                    {pendingVerifications.length} donor(s) awaiting review
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTab('verifications')}
                  >
                    Review
                  </Button>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* DONORS */}
      {tab === 'donors' && (
        <GlassCard className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead>
              <tr className="text-slate-500 border-b border-white/[0.08]">
                <th className="py-2.5 pr-3 font-medium">Donor</th>
                <th className="py-2.5 pr-3 font-medium">Group</th>
                <th className="py-2.5 pr-3 font-medium">City / PIN</th>
                <th className="py-2.5 pr-3 font-medium">Availability</th>
                <th className="py-2.5 pr-3 font-medium">Verification</th>
                <th className="py-2.5 font-medium">Donations</th>
              </tr>
            </thead>
            <tbody>
              {donors.map((d) => (
                <tr key={d.id} className="border-b border-white/[0.05] last:border-0">
                  <td className="py-2.5 pr-3 text-slate-200">{d.publicAlias}</td>
                  <td className="py-2.5 pr-3">
                    <Badge tone="crimson">{d.bloodGroup}</Badge>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-400">
                    {d.city} · {d.pinCodePrefix}
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={d.availability === 'available' ? 'emerald' : d.availability === 'standby' ? 'blue' : 'slate'}>
                      {d.availability.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={d.verificationStatus === 'verified' ? 'emerald' : d.verificationStatus === 'pending' ? 'amber' : 'crimson'}>
                      {d.verificationStatus.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-2.5 font-mono text-slate-300">{d.donationsCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* REQUESTS */}
      {tab === 'requests' && (
        <div className="space-y-3">
          {requests.map((r) => (
            <GlassCard key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-slate-400">{r.id.toUpperCase()}</span>
                  <Badge tone="crimson">{r.bloodGroup}</Badge>
                  <Badge tone={r.urgency === 'critical' ? 'crimson' : r.urgency === 'urgent' ? 'amber' : 'slate'}>
                    {r.urgency.toUpperCase()}
                  </Badge>
                  <Badge tone={r.status === 'fulfilled' ? 'emerald' : r.status === 'cancelled' ? 'slate' : 'blue'}>
                    {r.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-white">{r.hospital} · {r.city}</p>
                <p className="text-xs text-slate-400">
                  {r.unitsRequested} unit(s) · Needed {r.requiredDate} · {r.requesterName}
                </p>
              </div>
              {r.status !== 'fulfilled' && r.status !== 'cancelled' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    redpulseService.updateRequestStatus(r.id, 'fulfilled')
                    setRequests(redpulseService.getRequests())
                    showToast('Request marked fulfilled.', 'success')
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Fulfilled
                </Button>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      {/* VERIFICATIONS */}
      {tab === 'verifications' && (
        <div className="space-y-3">
          {pendingVerifications.length === 0 ? (
            <GlassCard className="text-center py-10 text-sm text-slate-400">
              No pending donor verifications. The clinical queue is clear.
            </GlassCard>
          ) : (
            pendingVerifications.map((d) => (
              <GlassCard key={d.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-white">{d.publicAlias}</p>
                  <p className="text-xs text-slate-400">
                    {d.bloodGroup} · {d.city} · {d.pinCodePrefix}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    ID + blood-group documentation submitted (fictional demo).
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleVerify(d.id, 'verified')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleVerify(d.id, 'rejected')}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* BANKS */}
      {tab === 'banks' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={() => setBankModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Register Blood Bank
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {banks.map((b) => (
              <GlassCard key={b.id} hover className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{b.name}</p>
                    <p className="text-xs text-slate-400">
                      {b.city} · PIN {b.pinCode}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge tone={b.verified ? 'emerald' : 'amber'}>
                      {b.verified ? 'VERIFIED' : 'PENDING'}
                    </Badge>
                    {b.emergency24x7 && <Badge tone="crimson">24×7</Badge>}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {BLOOD_GROUPS.map((g) => (
                    <div
                      key={g}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-1.5 text-center"
                    >
                      <p className="text-[10px] font-mono text-rose-300">{g}</p>
                      <p className="text-xs font-semibold text-white">
                        {b.inventory[g]}
                      </p>
                    </div>
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* CAMPS */}
      {tab === 'camps' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={() => setCampModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Camp
            </Button>
          </div>
          <div className="space-y-3">
            {camps.map((c) => (
              <GlassCard key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-white">{c.title}</p>
                    <Badge tone={c.status === 'completed' ? 'slate' : c.status === 'active' ? 'crimson' : 'emerald'}>
                      {c.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {c.venue} · {c.city} · {c.date} · {c.timeWindow}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {c.organizer} · {c.slotsBooked}/{c.slotsTotal} slots reserved
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    redpulseService.toggleCampStatus(c.id)
                    setCamps(redpulseService.getCamps())
                    showToast('Camp status updated.', 'success')
                  }}
                >
                  Cycle Status
                </Button>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <GlassCard className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[620px]">
            <thead>
              <tr className="text-slate-500 border-b border-white/[0.08]">
                <th className="py-2.5 pr-3 font-medium">User</th>
                <th className="py-2.5 pr-3 font-medium">Role</th>
                <th className="py-2.5 pr-3 font-medium">City</th>
                <th className="py-2.5 pr-3 font-medium">Status</th>
                <th className="py-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/[0.05] last:border-0">
                  <td className="py-2.5 pr-3">
                    <p className="text-slate-200">{u.name}</p>
                    <p className="text-[11px] text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <select
                      value={u.role}
                      onChange={(e) => {
                        redpulseService.updateUserRole(u.id, e.target.value as UserRole)
                        setUsers(redpulseService.getUsers())
                        showToast('User role updated.', 'success')
                      }}
                      className="rounded-lg border border-white/15 bg-[#0b0d14] px-2 py-1 text-xs text-white focus:outline-none"
                    >
                      <option value="donor">donor</option>
                      <option value="requester">requester</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-400">{u.city}</td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={u.status === 'active' ? 'emerald' : 'crimson'}>
                      {u.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-2.5">
                    <Button
                      variant={u.status === 'active' ? 'ghost' : 'outline'}
                      size="sm"
                      onClick={() => {
                        redpulseService.toggleUserStatus(u.id)
                        setUsers(redpulseService.getUsers())
                        showToast(
                          u.status === 'active' ? 'User suspended.' : 'User reactivated.',
                          'info',
                        )
                      }}
                    >
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* Add Bank Modal */}
      <Modal
        open={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        title="Register Blood Bank"
        subtitle="New blood banks are marked verified in demo mode."
      >
        <form onSubmit={handleAddBank} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Blood Bank Name
            </label>
            <input
              type="text"
              value={bankForm.name}
              onChange={(e) => setBankForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="City Pulse Central Blood Bank"
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">City</label>
              <input
                type="text"
                value={bankForm.city}
                onChange={(e) => setBankForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">PIN Code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={bankForm.pinCode}
                onChange={(e) =>
                  setBankForm((p) => ({ ...p, pinCode: e.target.value.replace(/\D/g, '') }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
          <label className="flex items-center gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={bankForm.emergency24x7}
              onChange={(e) =>
                setBankForm((p) => ({ ...p, emergency24x7: e.target.checked }))
              }
              className="h-4 w-4 accent-rose-600"
            />
            Emergency 24×7 operations
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setBankModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">Register Bank</Button>
          </div>
        </form>
      </Modal>

      {/* Add Camp Modal */}
      <Modal
        open={campModalOpen}
        onClose={() => setCampModalOpen(false)}
        title="Create Donation Camp"
        subtitle="Publish a new community donation drive."
        maxWidth="lg"
      >
        <form onSubmit={handleAddCamp} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Camp Title</label>
              <input
                type="text"
                value={campForm.title}
                onChange={(e) => setCampForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Pulse Innovation Campus Drive"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Organizer</label>
              <input
                type="text"
                value={campForm.organizer}
                onChange={(e) => setCampForm((p) => ({ ...p, organizer: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">City</label>
              <input
                type="text"
                value={campForm.city}
                onChange={(e) => setCampForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Venue</label>
              <input
                type="text"
                value={campForm.venue}
                onChange={(e) => setCampForm((p) => ({ ...p, venue: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Date</label>
              <input
                type="date"
                value={campForm.date}
                onChange={(e) => setCampForm((p) => ({ ...p, date: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Time Window</label>
              <input
                type="text"
                value={campForm.timeWindow}
                onChange={(e) => setCampForm((p) => ({ ...p, timeWindow: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Total Slots</label>
              <input
                type="number"
                min={10}
                max={1000}
                value={campForm.slotsTotal}
                onChange={(e) => setCampForm((p) => ({ ...p, slotsTotal: Number(e.target.value) }))}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCampModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">Publish Camp</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
