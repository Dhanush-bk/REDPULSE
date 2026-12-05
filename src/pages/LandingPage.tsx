import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  Droplets,
  HeartPulse,
  Lock,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Zap,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  fadeUpVariants,
  staggerContainerVariants,
} from '../animations/variants'
import { BloodDropCanvas } from '../components/three/BloodDropCanvas'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { StatCounter } from '../components/ui/StatCounter'
import { useToast } from '../components/ui/ToastContext'
import {
  DEMO_FAQS,
  DEMO_NETWORK_STATS,
  DEMO_TESTIMONIALS,
} from '../services/mockData'
import { redpulseService } from '../services/redpulseService'
import type { BloodGroup, DonationCamp } from '../types'
import {
  BLOOD_COMPATIBILITY,
  BLOOD_GROUPS,
} from '../utils/bloodCompatibility'
import { cn } from '../utils/cn'

export function LandingPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>('O-')
  const [openFaqId, setOpenFaqId] = useState<string>(DEMO_FAQS[0].id)
  const [camps, setCamps] = useState<DonationCamp[]>(() =>
    redpulseService.getCamps(),
  )
  const [reservingCamp, setReservingCamp] = useState<DonationCamp | null>(null)
  const [reserveName, setReserveName] = useState('')
  const [reserveGroup, setReserveGroup] = useState<BloodGroup>('O+')

  const activeProfile = BLOOD_COMPATIBILITY[selectedGroup]

  const handleConfirmCampReservation = (e: FormEvent) => {
    e.preventDefault()
    if (!reservingCamp || !reserveName.trim()) return
    const updated = redpulseService.reserveCampSlot(reservingCamp.id)
    if (updated) {
      setCamps(redpulseService.getCamps())
      showToast(
        `Slot reserved for ${reserveName.trim()} (${reserveGroup}) at ${reservingCamp.title}.`,
        'success',
      )
    } else {
      showToast('This camp has reached capacity.', 'error')
    }
    setReservingCamp(null)
    setReserveName('')
  }

  return (
    <div className="relative overflow-hidden">
      {/* Ambient background radials */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[540px] w-[760px] -translate-x-1/2 rounded-full bg-rose-600/12 blur-[140px]" />

      {/* 1. HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 space-y-7"
          >
            <motion.div variants={fadeUpVariants} className="inline-flex">
              <Badge tone="crimson" className="px-3.5 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Next-Gen Clinical Blood Coordination</span>
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeUpVariants}
              className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]"
            >
              One Donation.{' '}
              <span className="bg-gradient-to-r from-rose-400 via-rose-500 to-red-600 bg-clip-text text-transparent">
                Countless Possibilities.
              </span>{' '}
              A Life Saved.
            </motion.h1>

            <motion.p
              variants={fadeUpVariants}
              className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed"
            >
              REDPULSE connects verified blood donors, hospitals, blood banks,
              and emergency requesters through an encrypted, privacy-first
              coordination network.
            </motion.p>

            <motion.div
              variants={fadeUpVariants}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/find-blood')}
              >
                <Search className="h-5 w-5" />
                <span>Find Blood</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/become-donor')}
              >
                <UserPlus className="h-5 w-5 text-rose-400" />
                <span>Become a Donor</span>
              </Button>
            </motion.div>

            <motion.div
              variants={fadeUpVariants}
              className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-400"
            >
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-rose-400" />
                Zero public phone or address exposure
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Verified clinical & blood bank nodes
              </span>
            </motion.div>
          </motion.div>

          {/* Interactive 3D Blood Drop */}
          <div className="lg:col-span-5 relative h-[360px] sm:h-[440px] lg:h-[500px]">
            <div className="absolute inset-4 rounded-3xl border border-rose-500/20 bg-gradient-to-b from-rose-950/20 via-[#08090f]/40 to-transparent backdrop-blur-sm" />
            <BloodDropCanvas />
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-black/60 px-3.5 py-1 text-[10px] font-mono text-slate-300 backdrop-blur-md sm:text-[11px]">
              Drag to orbit · Interactive 3D Bio-Node
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANIMATED STATISTICS (Clearly Labelled Fictional Demo Data) */}
      <section className="scroll-reveal mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
            Network Telemetry
          </span>
          <Badge tone="amber">Fictional Demo Data</Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_NETWORK_STATS.map((stat) => (
            <GlassCard key={stat.id} hover className="relative overflow-hidden">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {stat.label}
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                <StatCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1.5 text-xs text-rose-300/80">{stat.note}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="scroll-reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <Badge tone="crimson">Workflow</Badge>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
            How REDPULSE Works
          </h2>
          <p className="mt-2 text-slate-400">
            Designed for rapid clinical response without compromising donor
            privacy.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Verify & Register',
              desc: 'Donors and hospitals complete verification. Donor contact details stay encrypted and hidden from public view.',
              icon: ShieldCheck,
            },
            {
              step: '02',
              title: 'Precision Matching',
              desc: 'Requesters filter by blood group, city, and PIN prefix, or submit an urgent hospital request.',
              icon: Zap,
            },
            {
              step: '03',
              title: 'Encrypted Relay & Save',
              desc: 'Donors receive a secure relay alert and choose when to accept, coordinating directly with the blood bank.',
              icon: HeartPulse,
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <GlassCard key={item.step} hover className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-sm text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* 4. BLOOD GROUP INFORMATION */}
      <section className="scroll-reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Badge tone="crimson">Compatibility Matrix</Badge>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
              Blood Group Intelligence
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Select a blood group to inspect red-cell compatibility and clinical
            demand notes.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-8">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 mb-8">
            {BLOOD_GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={cn(
                  'rounded-xl py-3 font-display text-lg font-bold transition-all cursor-pointer border',
                  selectedGroup === group
                    ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_24px_-4px_rgba(225,29,72,0.65)]'
                    : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.09] hover:text-white',
                )}
              >
                {group}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3 items-start">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-rose-400 text-sm font-medium">
                <Droplets className="h-4 w-4" />
                <span>{activeProfile.label}</span>
              </div>
              <h3 className="font-display text-3xl font-bold text-white">
                Type {activeProfile.group}
              </h3>
              <p className="text-xs font-mono text-slate-400">
                Prevalence: {activeProfile.populationShare}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {activeProfile.clinicalNote}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 space-y-3">
              <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                Can Donate Red Cells To
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProfile.canDonateTo.map((g) => (
                  <Badge key={g} tone="emerald" className="px-3 py-1 text-sm">
                    {g}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 space-y-3">
              <p className="text-xs font-mono uppercase tracking-wider text-sky-400">
                Can Receive Red Cells From
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProfile.canReceiveFrom.map((g) => (
                  <Badge key={g} tone="blue" className="px-3 py-1 text-sm">
                    {g}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 5. FEATURED DONATION CAMPS */}
      <section className="scroll-reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <Badge tone="crimson">Community Drives</Badge>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
              Featured Donation Camps
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/become-donor')}
          >
            Register as a Donor
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {camps.slice(0, 3).map((camp) => {
            const pct = Math.min(
              100,
              Math.round((camp.slotsBooked / camp.slotsTotal) * 100),
            )
            return (
              <GlassCard key={camp.id} hover className="flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="emerald">{camp.status.toUpperCase()}</Badge>
                    <span className="text-xs font-mono text-slate-400">
                      {camp.city}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {camp.title}
                  </h3>
                  <p className="text-xs text-rose-300">{camp.organizer}</p>
                  <div className="space-y-1.5 text-sm text-slate-400 pt-1">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-rose-400 shrink-0" />
                      <span>{camp.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-rose-400 shrink-0" />
                      <span>{camp.date}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-rose-400 shrink-0" />
                      <span>{camp.timeWindow}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-white/[0.07]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Slots Reserved</span>
                    <span className="font-mono text-white">
                      {camp.slotsBooked} / {camp.slotsTotal}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-rose-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    disabled={camp.slotsBooked >= camp.slotsTotal}
                    onClick={() => setReservingCamp(camp)}
                  >
                    {camp.slotsBooked >= camp.slotsTotal
                      ? 'Camp Full'
                      : 'Reserve Donation Slot'}
                  </Button>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* 6. WHY CHOOSE REDPULSE */}
      <section className="scroll-reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <Badge tone="crimson">Architecture</Badge>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
            Why Choose REDPULSE
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Privacy-Shielded Search',
              desc: 'Phone numbers and street addresses are never rendered in public donor directories.',
              icon: Lock,
            },
            {
              title: 'Verified Clinical Nodes',
              desc: 'Hospitals, blood banks, and donors undergo structured verification.',
              icon: ShieldCheck,
            },
            {
              title: 'Urgency-Aware Routing',
              desc: 'Critical trauma requests surface immediately to available compatible donors.',
              icon: Zap,
            },
            {
              title: 'Unified Dashboards',
              desc: 'Dedicated portals for donors, hospital requesters, and network admins.',
              icon: HeartPulse,
            },
          ].map((feat) => {
            const Icon = feat.icon
            return (
              <GlassCard key={feat.title} hover className="space-y-3">
                <Icon className="h-6 w-6 text-rose-400" />
                <h3 className="font-display text-lg font-semibold text-white">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* 7. TESTIMONIALS (Fictional Content) */}
      <section className="scroll-reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <Badge tone="amber">Fictional Stories</Badge>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
              Voices Across the Network
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-400">
            Illustrative fictional testimonials for demo preview
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((t) => (
            <GlassCard key={t.id} hover className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <Quote className="h-6 w-6 text-rose-500/70" />
                <p className="text-sm text-slate-200 leading-relaxed">
                  “{t.quote}”
                </p>
              </div>
              <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
                {t.bloodGroup && <Badge tone="crimson">{t.bloodGroup}</Badge>}
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="scroll-reveal mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <Badge tone="crimson">FAQ</Badge>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {DEMO_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id
            return (
              <GlassCard key={faq.id} padding="none" className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer hover:bg-white/[0.02]"
                >
                  <span className="font-medium text-white">{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 text-slate-400 shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180 text-rose-400',
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed border-t border-white/[0.06] pt-3">
                    {faq.answer}
                  </div>
                )}
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* Camp Reservation Modal */}
      <Modal
        open={Boolean(reservingCamp)}
        onClose={() => setReservingCamp(null)}
        title="Reserve Donation Camp Slot"
        subtitle={
          reservingCamp
            ? `${reservingCamp.title} · ${reservingCamp.date}`
            : undefined
        }
      >
        <form onSubmit={handleConfirmCampReservation} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Your Full Name
            </label>
            <input
              type="text"
              required
              value={reserveName}
              onChange={(e) => setReserveName(e.target.value)}
              placeholder="e.g., Aarav Mehta"
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Blood Group
            </label>
            <select
              value={reserveGroup}
              onChange={(e) => setReserveGroup(e.target.value as BloodGroup)}
              className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
            >
              {BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setReservingCamp(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm Slot
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
