import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { useToast } from '../components/ui/ToastContext'
import { redpulseService } from '../services/redpulseService'
import type {
  AvailabilityPreference,
  BloodGroup,
  Donor,
} from '../types'
import { BLOOD_GROUPS } from '../utils/bloodCompatibility'
import { cn } from '../utils/cn'

interface DonorFormState {
  fullName: string
  email: string
  phone: string
  bloodGroup: BloodGroup
  city: string
  pinCode: string
  availabilityPreference: AvailabilityPreference
  privacyConsent: boolean
}

type FormErrors = Partial<Record<keyof DonorFormState, string>>

const initialForm: DonorFormState = {
  fullName: '',
  email: '',
  phone: '',
  bloodGroup: 'O+',
  city: '',
  pinCode: '',
  availabilityPreference: 'immediate',
  privacyConsent: false,
}

export function BecomeDonorPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState<DonorFormState>(initialForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registeredDonor, setRegisteredDonor] = useState<Donor | null>(null)

  const updateField = <K extends keyof DonorFormState>(
    field: K,
    value: DonorFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = (): boolean => {
    const next: FormErrors = {}
    if (form.fullName.trim().length < 3) {
      next.fullName = 'Please enter your full name (at least 3 characters).'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!/^\+?[0-9][0-9\s-]{8,14}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number (9–15 digits).'
    }
    if (!form.city.trim()) {
      next.city = 'City is required.'
    }
    if (!/^[0-9]{5,6}$/.test(form.pinCode.trim())) {
      next.pinCode = 'PIN code must be 5–6 digits.'
    }
    if (!form.privacyConsent) {
      next.privacyConsent =
        'You must consent to the privacy policy to register.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setIsSubmitting(true)
    window.setTimeout(() => {
      const donor = redpulseService.registerDonor({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        bloodGroup: form.bloodGroup,
        city: form.city,
        pinCode: form.pinCode,
        availabilityPreference: form.availabilityPreference,
      })
      setRegisteredDonor(donor)
      setIsSubmitting(false)
      showToast('Donor registration submitted for clinical verification.', 'success')
    }, 600)
  }

  if (registeredDonor) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <GlassCard className="text-center space-y-5 p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            </div>
            <Badge tone="emerald">Registration Submitted</Badge>
            <h1 className="font-display text-3xl font-bold text-white">
              Welcome to the Pulse Network
            </h1>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Your donor profile has been created under the public alias{' '}
              <strong className="text-white">{registeredDonor.publicAlias}</strong>.
              Clinical verification is now pending. Your phone number and full
              address are never displayed publicly.
            </p>

            <div className="grid grid-cols-2 gap-3 text-left pt-2">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <p className="text-xs text-slate-500">Blood Group</p>
                <p className="font-display text-lg font-bold text-rose-400">
                  {registeredDonor.bloodGroup}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <p className="text-xs text-slate-500">Masked PIN</p>
                <p className="font-mono text-lg font-semibold text-white">
                  {registeredDonor.pinCodePrefix}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-3">
              <Button variant="primary" onClick={() => navigate('/dashboard/donor')}>
                <UserPlus className="h-4 w-4" />
                Open Donor Dashboard
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setRegisteredDonor(null)
                  setForm(initialForm)
                }}
              >
                Register Another Donor
              </Button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <Badge tone="crimson">
              <HeartPulse className="h-3.5 w-3.5" />
              Donor Onboarding
            </Badge>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
              Become a Verified Donor
            </h1>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              Join a privacy-first clinical network. You choose when you are
              available, and your contact details are only shared through
              encrypted relay after you accept a request.
            </p>
          </div>

          <div className="space-y-3">
            {[
              'Phone & address never exposed in public search',
              'Availability control with instant standby toggle',
              'Verified clinical partners & blood banks',
              'Donation history and digital certificates',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-200 leading-relaxed">
            <strong className="block mb-1 font-semibold">Clinical Note</strong>
            Standard whole-blood donation intervals are typically 56–90 days.
            This demo platform does not replace your physician’s eligibility
            assessment.
          </div>
        </div>

        <div className="lg:col-span-7">
          <GlassCard className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full Name"
                  required
                  error={errors.fullName}
                  htmlFor="donor-name"
                >
                  <input
                    id="donor-name"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Aarav Mehta"
                    className={inputClass(!!errors.fullName)}
                  />
                </Field>

                <Field
                  label="Email Address"
                  required
                  error={errors.email}
                  htmlFor="donor-email"
                >
                  <input
                    id="donor-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass(!!errors.email)}
                  />
                </Field>

                <Field
                  label="Phone Number"
                  required
                  error={errors.phone}
                  htmlFor="donor-phone"
                  hint="Never shown publicly"
                >
                  <input
                    id="donor-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className={inputClass(!!errors.phone)}
                  />
                </Field>

                <Field label="Blood Group" required htmlFor="donor-group">
                  <select
                    id="donor-group"
                    value={form.bloodGroup}
                    onChange={(e) =>
                      updateField('bloodGroup', e.target.value as BloodGroup)
                    }
                    className={selectClass}
                  >
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  label="City"
                  required
                  error={errors.city}
                  htmlFor="donor-city"
                >
                  <input
                    id="donor-city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Bengaluru"
                    className={inputClass(!!errors.city)}
                  />
                </Field>

                <Field
                  label="PIN Code"
                  required
                  error={errors.pinCode}
                  htmlFor="donor-pin"
                  hint="Only masked prefix is public"
                >
                  <input
                    id="donor-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    value={form.pinCode}
                    onChange={(e) =>
                      updateField('pinCode', e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="560034"
                    className={inputClass(!!errors.pinCode)}
                  />
                </Field>
              </div>

              <fieldset>
                <legend className="block text-xs font-medium text-slate-300 mb-2">
                  Availability Preference <span className="text-rose-400">*</span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      {
                        value: 'immediate',
                        title: 'Immediate',
                        desc: 'Ready when nearby',
                      },
                      {
                        value: 'weekends',
                        title: 'Weekends',
                        desc: 'Sat & Sun windows',
                      },
                      {
                        value: 'emergency-only',
                        title: 'Emergency Only',
                        desc: 'Critical alerts only',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField('availabilityPreference', opt.value)
                      }
                      className={cn(
                        'rounded-xl border p-3 text-left transition-colors cursor-pointer',
                        form.availabilityPreference === opt.value
                          ? 'border-rose-500/60 bg-rose-500/10'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]',
                      )}
                    >
                      <span className="block text-sm font-medium text-white">
                        {opt.title}
                      </span>
                      <span className="block text-[11px] text-slate-400 mt-0.5">
                        {opt.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer text-xs leading-relaxed',
                  errors.privacyConsent
                    ? 'border-rose-500/50 bg-rose-500/5'
                    : 'border-white/10 bg-white/[0.03]',
                )}
              >
                <input
                  type="checkbox"
                  checked={form.privacyConsent}
                  onChange={(e) =>
                    updateField('privacyConsent', e.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-rose-600 rounded shrink-0"
                />
                <span className="text-slate-300">
                  I consent to REDPULSE storing my registration data for
                  verified donor matching. I understand my phone number and full
                  address will never be publicly displayed, and I can withdraw
                  consent at any time.
                </span>
              </label>
              {errors.privacyConsent && (
                <p className="text-xs text-rose-400">{errors.privacyConsent}</p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
              >
                {isSubmitting ? (
                  'Submitting Registration…'
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Submit Donor Registration
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-[11px] text-slate-500">
                Demo registration — fictional data only. No real medical
                records are stored.
              </p>
            </form>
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

const selectClass =
  'w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none'

function Field({
  label,
  required,
  error,
  hint,
  htmlFor,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  hint?: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-300">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
        {hint && <span className="text-[10px] text-slate-500">{hint}</span>}
      </div>
      {children}
      {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
    </div>
  )
}
