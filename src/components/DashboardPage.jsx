import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Activity,
  Award,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Crown,
  Droplets,
  FileText,
  Flame,
  HeartPulse,
  Lock,
  Plus,
  Printer,
  Scale,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-react'
import {
  calculateBMI,
  classifyBloodGlucose,
  classifyBloodPressure,
  formatDateIndo,
  formatRupiah,
  getRiskMeta,
} from '../utils/healthUtils'
import { DAILY_CHALLENGES } from '../data/mockData'
import VitalChart from './VitalChart'

const TONE_BADGE = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function DashboardPage({
  account,
  activeProfile,
  onSelectProfile,
  onNavigateService,
  onNavigateTab,
  onOpenPlanModal,
  onToggleWaReminder,
}) {
  const [reportOpen, setReportOpen] = useState(false)

  useEffect(() => {
    if (!reportOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setReportOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [reportOpen])

  const sortedVitalsDesc =
    activeProfile.vitals && activeProfile.vitals.length > 0
      ? [...activeProfile.vitals].sort((a, b) => new Date(b.date) - new Date(a.date))
      : []
  const latestVital = sortedVitalsDesc[0] || null

  const riskMeta = getRiskMeta(activeProfile.riskScore)
  const bmi = calculateBMI(latestVital?.weight || activeProfile.weightKg, activeProfile.heightCm)
  const bpClass = latestVital ? classifyBloodPressure(latestVital.systolic, latestVital.diastolic) : null
  const glClass = latestVital ? classifyBloodGlucose(latestVital.glucose, 'sewaktu') : null

  // Filter jadwal secara akurat khusus untuk profil yang sedang dipilih
  const profileBooking = account.bookings.find(
    (b) => b.status === 'Terjadwal' && b.profileId === activeProfile.id,
  )
  const otherMemberBooking = !profileBooking
    ? account.bookings.find((b) => b.status === 'Terjadwal' && b.profileId !== activeProfile.id)
    : null

  const completedCount = account.completedChallenges.length
  const totalChallenges = DAILY_CHALLENGES.length
  const pointsValueRp = Math.floor(account.points / 20) * 1000

  // Circular gauge SVG values
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const strokeOffset = circumference - (Math.min(100, activeProfile.riskScore) / 100) * circumference

  const handleShareWhatsApp = () => {
    const bpText = latestVital ? `${latestVital.systolic}/${latestVital.diastolic} mmHg (${bpClass?.label})` : 'Belum tercatat'
    const glText = latestVital ? `${latestVital.glucose} mg/dL (${glClass?.label})` : 'Belum tercatat'
    const msg = [
      `*Ringkasan Pantauan Preventif — CegahDini*`,
      `Nama: ${activeProfile.name} (${activeProfile.relation}, ${activeProfile.age} thn)`,
      `Skor Risiko PTM: ${activeProfile.riskScore}/100 (${riskMeta.level})`,
      `Tekanan Darah Terakhir: ${bpText}`,
      `Gula Darah (GDS): ${glText}`,
      `IMT / Berat: ${bmi.value || '-'} (${bmi.category}, ${latestVital?.weight || activeProfile.weightKg} kg)`,
      `Pengingat Cek Berikutnya: ${formatDateIndo(profileBooking?.date || activeProfile.nextReminder)}`,
      ``,
      `_Catatan: Ringkasan edukasi preventif CegahDini (bukan diagnosis medis)._`,
    ].join('\n')
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }

  const isKader = account.role === 'kader'

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in">
      {/* Profile Switcher (Mode Keluarga / Kader Posbindu) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
              {isKader ? 'Mode Kader Posbindu · Pilih Warga Binaan' : 'Mode Pantau Keluarga · Pilih Profil'}
            </p>
            <p className="text-xs text-slate-500">
              Skor risiko, grafik vital, dan jadwal otomatis menyesuaikan profil yang dipilih.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateService('keluarga')}
            className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {isKader ? 'Tambah Warga' : 'Tambah Keluarga'}
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar snap-x">
          {account.profiles.map((prof) => {
            const isSelected = prof.id === activeProfile.id
            const profRisk = getRiskMeta(prof.riskScore)
            return (
              <button
                key={prof.id}
                type="button"
                onClick={() => onSelectProfile(prof.id)}
                className={`snap-start shrink-0 text-left rounded-2xl border px-3.5 py-2.5 transition cursor-pointer min-w-[175px] max-w-[230px] ${
                  isSelected
                    ? 'border-teal-600 bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-teal-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold truncate">{prof.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                      isSelected ? 'bg-white/20 text-white' : TONE_BADGE[profRisk.tone]
                    }`}
                  >
                    {profRisk.shortLabel}
                  </span>
                </div>
                <p className={`text-[11px] mt-0.5 truncate ${isSelected ? 'text-teal-100' : 'text-slate-500'}`}>
                  {prof.relation} · {prof.age} thn
                </p>
                {!prof.hasSmartphone && (
                  <span
                    className={`mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      isSelected ? 'bg-amber-300/25 text-amber-100' : 'bg-amber-100/80 text-amber-800'
                    }`}
                  >
                    <Smartphone className="h-3 w-3" />
                    Tanpa HP · Terkelola
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Main Hero Grid: Risk Score + Points & Next Schedule */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Risk Score Card */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Status Preventif: {activeProfile.name}
                </h2>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${riskMeta.badgeClass}`}>
                  {riskMeta.level}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{activeProfile.note}</p>
            </div>
            {!activeProfile.hasSmartphone && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800 shrink-0">
                <Users className="h-3.5 w-3.5" />
                {activeProfile.managedByLabel}
              </span>
            )}
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-center gap-4 sm:gap-5 py-1">
            {/* Circular Risk Gauge */}
            <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="9" />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke={riskMeta.barColor}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold tabular-nums text-slate-900">{activeProfile.riskScore}</span>
                <span className="text-[10px] font-semibold text-slate-500">dari 100</span>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2.5">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{riskMeta.summary}</p>
              {/* Compact Risk Zone Indicator */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 text-[10px] font-bold">
                <span
                  className={`rounded-lg px-2 py-0.5 border ${
                    activeProfile.riskScore < 35
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-slate-50 text-slate-400 border-slate-200/80'
                  }`}
                >
                  0–34 Rendah
                </span>
                <span
                  className={`rounded-lg px-2 py-0.5 border ${
                    activeProfile.riskScore >= 35 && activeProfile.riskScore < 65
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-slate-50 text-slate-400 border-slate-200/80'
                  }`}
                >
                  35–64 Waspada
                </span>
                <span
                  className={`rounded-lg px-2 py-0.5 border ${
                    activeProfile.riskScore >= 65
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-slate-50 text-slate-400 border-slate-200/80'
                  }`}
                >
                  65–100 Tinggi
                </span>
              </div>
            </div>
          </div>

          {/* Action Bar Anchored Cleanly at Bottom */}
          <div className="mt-auto pt-3.5 border-t border-slate-100 flex flex-wrap justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => onNavigateService('skrining')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              Ulangi Skrining
            </button>
            <button
              type="button"
              onClick={() => onNavigateService('booking')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-3.5 py-2 text-xs font-bold text-teal-800 transition cursor-pointer"
            >
              <Store className="h-4 w-4" />
              Booking Cek
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-teal-600" />
              Ringkasan PDF
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800 transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              Kirim WA
            </button>
          </div>
        </div>

        {/* Points + Next Checkup Card */}
        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
          {/* Poin Sehat Card */}
          <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-700 p-4 sm:p-5 text-white shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-teal-100 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber-300" />
                  Saldo Poin Sehat
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {account.points} <span className="text-sm font-semibold text-teal-100">Poin</span>
                </p>
                <p className="text-[11px] text-emerald-100 mt-0.5">
                  Setara potongan cek hingga <strong>{formatRupiah(pointsValueRp)}</strong> di mitra lokal
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateService('tantangan')}
                className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 text-xs font-bold text-white transition cursor-pointer shrink-0"
              >
                + Misi ({completedCount}/{totalChallenges})
              </button>
            </div>
          </div>

          {/* Upcoming Checkup Schedule (Filtered for Active Profile) */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <CalendarClock className="h-4 w-4 text-teal-600 shrink-0" />
                Jadwal Cek · {activeProfile.name}
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('riwayat')}
                className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer shrink-0"
              >
                Lihat Semua
              </button>
            </div>

            {profileBooking ? (
              <div className="mt-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900 truncate">{profileBooking.partnerName}</p>
                  <span className="rounded-md bg-teal-100 text-teal-800 px-2 py-0.5 text-[10px] font-bold shrink-0">
                    {profileBooking.code}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 truncate">{profileBooking.packageName}</p>
                <p className="text-[11px] font-semibold text-teal-700 mt-1">
                  {formatDateIndo(profileBooking.date)} · {profileBooking.time} ·{' '}
                  {formatRupiah(profileBooking.totalPrice)}
                </p>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 border border-amber-100 p-3">
                  <p className="text-xs text-amber-900">
                    Pengingat cek berikutnya: <strong>{formatDateIndo(activeProfile.nextReminder)}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateService('booking')}
                    className="rounded-lg bg-amber-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700 cursor-pointer shrink-0"
                  >
                    Jadwalkan
                  </button>
                </div>
                {otherMemberBooking && (
                  <p className="text-[11px] text-slate-500 px-1 truncate">
                    Jadwal {isKader ? 'warga' : 'keluarga'} lain:{' '}
                    <strong className="text-slate-700">{otherMemberBooking.profileName}</strong> (
                    {formatDateIndo(otherMemberBooking.date)})
                  </p>
                )}
              </div>
            )}

            {/* Pengingat WA Otomatis (Fitur Plus untuk Keluarga, Gratis untuk Kader) */}
            {!isKader && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 min-w-0">
                  <BellRing className={`h-3.5 w-3.5 shrink-0 ${account.isPlus && account.waAutoReminder ? 'text-emerald-600' : 'text-amber-500'}`} />
                  <span className="truncate font-semibold">Pengingat WA Otomatis (H-3 &amp; H-1)</span>
                </div>
                {account.isPlus ? (
                  <button
                    type="button"
                    onClick={onToggleWaReminder}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold transition cursor-pointer shrink-0 ${
                      account.waAutoReminder
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                    }`}
                  >
                    {account.waAutoReminder ? 'Aktif' : 'Nonaktif'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenPlanModal}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 hover:bg-amber-200 px-2.5 py-1 text-[10px] font-extrabold text-amber-900 transition cursor-pointer shrink-0"
                  >
                    <Lock className="h-3 w-3" />
                    Fitur Plus
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Vital Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Tekanan Darah</span>
            <Activity className="h-4 w-4 text-teal-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-extrabold tabular-nums text-slate-900">
            {latestVital ? `${latestVital.systolic}/${latestVital.diastolic}` : '-'}
            <span className="text-[11px] sm:text-xs font-medium text-slate-400 ml-1">mmHg</span>
          </p>
          {bpClass ? (
            <span
              className={`mt-2 inline-block rounded-lg border px-2 py-0.5 text-[10px] font-bold ${TONE_BADGE[bpClass.tone]}`}
            >
              {bpClass.label}
            </span>
          ) : (
            <span className="mt-2 inline-block text-[10px] font-semibold text-slate-400">Belum tercatat</span>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Gula Darah (GDS)</span>
            <Droplets className="h-4 w-4 text-sky-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-extrabold tabular-nums text-slate-900">
            {latestVital ? latestVital.glucose : '-'}
            <span className="text-[11px] sm:text-xs font-medium text-slate-400 ml-1">mg/dL</span>
          </p>
          {glClass ? (
            <span
              className={`mt-2 inline-block rounded-lg border px-2 py-0.5 text-[10px] font-bold ${TONE_BADGE[glClass.tone]}`}
            >
              {glClass.label}
            </span>
          ) : (
            <span className="mt-2 inline-block text-[10px] font-semibold text-slate-400">Belum tercatat</span>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">IMT &amp; Berat</span>
            <Scale className="h-4 w-4 text-emerald-600 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-extrabold tabular-nums text-slate-900">
            {bmi.value || '-'}
            <span className="text-[11px] sm:text-xs font-medium text-slate-400 ml-1">
              ({latestVital?.weight || activeProfile.weightKg} kg)
            </span>
          </p>
          <span
            className={`mt-2 inline-block rounded-lg border px-2 py-0.5 text-[10px] font-bold ${TONE_BADGE[bmi.tone]}`}
          >
            {bmi.category}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Kolesterol / Asam Urat</span>
            <HeartPulse className="h-4 w-4 text-rose-500 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-extrabold tabular-nums text-slate-900">
            {latestVital?.cholesterol || '-'}
            <span className="text-xs font-medium text-slate-400 mx-1">/</span>
            {latestVital?.uricAcid || '-'}
          </p>
          <span className="mt-2 inline-block rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600">
            {latestVital ? `Update ${formatDateIndo(latestVital.date)}` : 'Belum tercatat'}
          </span>
        </div>
      </section>

      {/* Interactive Trend Chart */}
      <VitalChart vitals={activeProfile.vitals} onAddVital={() => onNavigateService('tracker')} />

      {/* Quick Access to 5 Core Features */}
      <section>
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-extrabold text-slate-900">5 Layanan Preventif Utama</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('layanan')}
            className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
          >
            Buka Semua <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            {
              id: 'skrining',
              icon: ClipboardCheck,
              title: 'Skrining Risiko',
              desc: 'Cek skor PTM 2 menit + IMT',
              color: 'bg-teal-50 text-teal-700',
            },
            {
              id: 'tracker',
              icon: Activity,
              title: 'Catat Vital',
              desc: 'Input tensi, gula & grafik',
              color: 'bg-sky-50 text-sky-700',
            },
            {
              id: 'booking',
              icon: Store,
              title: 'Booking Apotek',
              desc: 'Cek lokal mulai Rp15rb',
              color: 'bg-emerald-50 text-emerald-700',
            },
            {
              id: 'tantangan',
              icon: Flame,
              title: 'G4G1L5 & Poin',
              desc: 'Misi sehat & gizi lokal',
              color: 'bg-amber-50 text-amber-700',
            },
            {
              id: 'keluarga',
              icon: Users,
              title: isKader ? 'Pantau Warga' : 'Pantau Keluarga',
              desc: isKader ? 'Kelola warga tanpa HP' : 'Mode orang tua tanpa HP',
              color: 'bg-indigo-50 text-indigo-700',
            },
          ].map((svc, idx) => {
            const Icon = svc.icon
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => onNavigateService(svc.id)}
                className={`group text-left rounded-2xl border border-slate-200/80 bg-white hover:border-teal-400 hover:shadow-sm p-3.5 transition cursor-pointer ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${svc.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <p className="mt-2.5 text-xs font-extrabold text-slate-900 group-hover:text-teal-700">{svc.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{svc.desc}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Kemenkes G4G1L5 Quick Reminder Banner */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-600 p-2 text-white shrink-0">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-emerald-950">
              Tips Cegah Sebelum Sakit — Aturan G4G1L5 Kemenkes RI
            </p>
            <p className="text-xs text-emerald-900/80 mt-0.5 leading-relaxed">
              Batasi harian per orang: <strong>4 sdm Gula</strong> (50g) · <strong>1 sdt Garam</strong> (5g) ·{' '}
              <strong>5 sdm Lemak/Minyak</strong> (67g). Selesaikan misi harian untuk kumpulkan Poin Sehat!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateService('tantangan')}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2.5 text-xs font-bold text-white transition cursor-pointer shrink-0"
        >
          <CheckCircle2 className="h-4 w-4" />
          Buka Panduan Gizi
        </button>
      </section>

      {/* High Risk Gentle Alert Banner */}
      {activeProfile.riskScore >= 65 && (
        <section className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-extrabold text-rose-900">
                Perhatian Khusus untuk {activeProfile.name} (Skor Risiko {activeProfile.riskScore}/100)
              </p>
              <p className="text-xs text-rose-800/90 mt-0.5 leading-relaxed">
                Disarankan menjadwalkan pemeriksaan fisik preventif (tensi &amp; gula darah) di Apotek Sahabat Sehat
                Kajen atau Home-Check Lansia dalam minggu ini.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateService('booking')}
            className="rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 py-2.5 text-xs font-bold text-white transition cursor-pointer shrink-0"
          >
            Pesan Cek Sekarang
          </button>
        </section>
      )}

      {/* Printable Health Summary Modal (PDF Kontrol Dokter) */}
      {reportOpen &&
        createPortal(
          <div
            onClick={() => setReportOpen(false)}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print-only-sheet"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-7 shadow-2xl space-y-5 animate-fade-in print-only-sheet"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                    <HeartPulse className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">Ringkasan Riwayat Kontrol Preventif</h3>
                    <p className="text-xs text-slate-500">
                      CegahDini · Dicetak untuk bahan pendamping kontrol di faskes/dokter
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  aria-label="Tutup Ringkasan"
                  className="no-print rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Patient Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs">
                <div>
                  <p className="text-slate-500">Nama Pasien / Profil</p>
                  <p className="font-extrabold text-slate-900 text-sm">{activeProfile.name}</p>
                  <p className="text-slate-600 mt-0.5">
                    {activeProfile.relation} · {activeProfile.age} thn · {activeProfile.gender}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Status Skrining Risiko PTM</p>
                  <p className="font-extrabold text-slate-900 text-sm">
                    Skor {activeProfile.riskScore}/100 ({riskMeta.level})
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    IMT: {bmi.value || '-'} ({bmi.category}) · {activeProfile.heightCm} cm /{' '}
                    {latestVital?.weight || activeProfile.weightKg} kg
                  </p>
                </div>
              </div>

              {/* Historical Vital Table */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  Riwayat Pengukuran Vital ({sortedVitalsDesc.length} Catatan)
                </h4>
                {sortedVitalsDesc.length === 0 ? (
                  <p className="text-xs text-slate-500 rounded-xl border border-slate-200 p-4 text-center">
                    Belum ada catatan vital tersimpan untuk profil ini.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2 font-bold">Tanggal</th>
                          <th className="px-3 py-2 font-bold">Tensi</th>
                          <th className="px-3 py-2 font-bold">GDS</th>
                          <th className="px-3 py-2 font-bold">Kol / AU</th>
                          <th className="px-3 py-2 font-bold">Berat</th>
                          <th className="px-3 py-2 font-bold">Lokasi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {sortedVitalsDesc.map((v) => (
                          <tr key={v.id}>
                            <td className="px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">
                              {formatDateIndo(v.date)}
                            </td>
                            <td className="px-3 py-2 font-bold text-slate-900 whitespace-nowrap">
                              {v.systolic}/{v.diastolic}
                            </td>
                            <td className="px-3 py-2 text-slate-700">{v.glucose}</td>
                            <td className="px-3 py-2 text-slate-700 whitespace-nowrap">
                              {v.cholesterol || '-'} / {v.uricAcid || '-'}
                            </td>
                            <td className="px-3 py-2 text-slate-700">{v.weight} kg</td>
                            <td className="px-3 py-2 text-slate-600">{v.location}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-[11px] text-teal-900 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Catatan Medis:</strong> Dokumen ini adalah ringkasan catatan pemantauan mandiri &amp; cek
                  preventif dari platform CegahDini, bukan surat diagnosis medis resmi dokter.
                </span>
              </div>

              {!isKader && !account.isPlus && (
                <div className="no-print rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2">
                    <Crown className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Pratinjau Gratis:</strong> Untuk mencetak atau menyimpan PDF resmi kontrol dokter, aktifkan{' '}
                      <strong>CegahDini Plus (Rp19rb/bln)</strong>.
                    </span>
                  </div>
                </div>
              )}

              <div className="no-print flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 text-xs font-bold text-emerald-800 cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  Kirim Ringkasan ke WA
                </button>
                {isKader || account.isPlus ? (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    Cetak / Simpan PDF
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReportOpen(false)
                      onOpenPlanModal?.()
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Crown className="h-4 w-4" />
                    Buka Cetak PDF (CegahDini Plus)
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
