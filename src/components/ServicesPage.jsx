import { useEffect, useState } from 'react'
import {
  Activity,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crown,
  Flame,
  HeartHandshake,
  Info,
  Lock,
  MapPin,
  Plus,
  QrCode,
  ShieldCheck,
  Smartphone,
  Star,
  Store,
  UserPlus,
  Users,
  Utensils,
} from 'lucide-react'
import {
  CHECKUP_PACKAGES,
  DAILY_CHALLENGES,
  LOCAL_NUTRITION_GUIDES,
  PARTNERS,
  REWARD_VOUCHERS,
} from '../data/mockData'
import {
  calculateBMI,
  classifyBloodGlucose,
  classifyBloodPressure,
  evaluateRiskScreening,
  formatDateIndo,
  formatRupiah,
  getRelativeIsoDate,
  getRiskMeta,
} from '../utils/healthUtils'

const BASE_VITAL_LOCATIONS = [
  'Apotek Sahabat Sehat Kajen',
  'Posbindu Balai Desa Kajen',
  'Posbindu PTM Balai Desa Kajen',
  'Klinik Pratama Harapan Bunda',
  'Apotek Berkah Farma Waturoyo',
  'Cek Mandiri di Rumah',
]

function buildScreeningFormForProfile(profile) {
  const defaults = profile?.screeningDefaults || {}
  return {
    age: profile?.age || 30,
    height: profile?.heightCm || 165,
    weight: profile?.weightKg || 62,
    familyHistory: defaults.familyHistory || (profile?.age >= 45 ? 'ya' : 'tidak_tahu'),
    dietHabit: defaults.dietHabit || 'kadang',
    activity: defaults.activity || 'sedang',
    smoking: defaults.smoking || 'tidak',
    mildSymptoms: defaults.mildSymptoms || (profile?.riskScore >= 55 ? 'ya' : 'tidak'),
  }
}

export default function ServicesPage({
  account,
  activeProfile,
  activeSubTab = 'skrining',
  onChangeSubTab,
  vitalPrefill = null,
  onClearVitalPrefill,
  onSelectProfile,
  onSaveScreening,
  onSaveVital,
  onCreateBooking,
  onToggleChallenge,
  onAddProfile,
  onNavigateTab,
  onOpenPlanModal,
}) {
  const isKader = account.role === 'kader'
  const maxFamilyProfiles = account.isPlus ? 5 : 3
  const isAtProfileLimit = !isKader && account.profiles.length >= maxFamilyProfiles
  const defaultVitalLocation = isKader ? 'Posbindu Balai Desa Kajen' : 'Apotek Sahabat Sehat Kajen'

  const serviceTabs = [
    { id: 'skrining', label: 'Skrining 2 Menit', icon: ClipboardCheck },
    { id: 'tracker', label: 'Catat Vital', icon: Activity },
    { id: 'booking', label: 'Booking Apotek', icon: Store },
    { id: 'tantangan', label: 'G4G1L5 & Poin', icon: Flame },
    { id: 'keluarga', label: isKader ? 'Pantau Warga' : 'Pantau Keluarga', icon: Users },
  ]

  // --- TAB 1: SKRINING RISIKO STATE ---
  const [screenForm, setScreenForm] = useState(() => buildScreeningFormForProfile(activeProfile))
  const [screeningResult, setScreeningResult] = useState(null)

  useEffect(() => {
    setScreenForm(buildScreeningFormForProfile(activeProfile))
    setScreeningResult(null)
  }, [activeProfile.id])

  const liveBmi = calculateBMI(screenForm.weight, screenForm.height)

  const handleRunScreening = (e) => {
    e.preventDefault()
    const res = evaluateRiskScreening(screenForm)
    setScreeningResult(res)
    onSaveScreening({
      profileId: activeProfile.id,
      profileName: activeProfile.name,
      score: res.score,
      level: res.level,
      bmi: res.bmi.value,
      topAdvice: res.recommendations[0],
      weightKg: Number(screenForm.weight),
      heightCm: Number(screenForm.height),
    })
  }

  // --- TAB 2: CATAT VITAL STATE ---
  const todayIso = getRelativeIsoDate(0)
  const [vitalForm, setVitalForm] = useState({
    date: todayIso,
    systolic: '128',
    diastolic: '82',
    glucose: '124',
    cholesterol: '192',
    uricAcid: '5.8',
    weight: String(activeProfile.weightKg || 63),
    location: defaultVitalLocation,
  })
  const [vitalSaved, setVitalSaved] = useState(false)
  const [vitalError, setVitalError] = useState('')

  useEffect(() => {
    setVitalForm((prev) => ({
      ...prev,
      weight: String(activeProfile.weightKg || 63),
      location: vitalPrefill?.location || defaultVitalLocation,
    }))
    setVitalSaved(false)
    setVitalError('')
  }, [activeProfile.id, defaultVitalLocation])

  useEffect(() => {
    if (!vitalPrefill) return
    setVitalForm((prev) => ({
      ...prev,
      date: vitalPrefill.date || todayIso,
      location: vitalPrefill.location || defaultVitalLocation,
      weight: String(activeProfile.weightKg || prev.weight),
    }))
    setVitalSaved(false)
    setVitalError('')
    if (onClearVitalPrefill) onClearVitalPrefill()
  }, [vitalPrefill?.nonce])

  const vitalLocations = BASE_VITAL_LOCATIONS.includes(vitalForm.location)
    ? BASE_VITAL_LOCATIONS
    : [vitalForm.location, ...BASE_VITAL_LOCATIONS]

  const sysNum = Number(vitalForm.systolic)
  const diaNum = Number(vitalForm.diastolic)
  const isInvalidBpPair = Boolean(sysNum && diaNum && sysNum <= diaNum)
  const previewBp = isInvalidBpPair
    ? {
        label: 'Angka Tidak Valid',
        tone: 'rose',
        advice: 'Nilai Sistolik (atas) harus lebih besar dari Diastolik (bawah). Periksa kembali angka tensi Anda.',
      }
    : classifyBloodPressure(vitalForm.systolic, vitalForm.diastolic)
  const previewGl = classifyBloodGlucose(vitalForm.glucose, 'sewaktu')

  const PREVIEW_TONE_TEXT = {
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    rose: 'text-rose-700',
    slate: 'text-slate-600',
  }

  const handleSaveVital = (e) => {
    e.preventDefault()
    setVitalError('')
    const sys = Number(vitalForm.systolic)
    const dia = Number(vitalForm.diastolic)
    const glu = Number(vitalForm.glucose)
    if (!sys || !dia || sys < 70 || sys > 250 || dia < 40 || dia > 150) {
      setVitalError('Mohon masukkan tekanan darah sistolik (70–250) dan diastolik (40–150) yang valid.')
      return
    }
    if (sys <= dia) {
      setVitalError('Nilai Sistolik (atas) harus lebih besar dari Diastolik (bawah).')
      return
    }
    if (!glu || glu < 40 || glu > 600) {
      setVitalError('Mohon masukkan nilai gula darah sewaktu yang valid (40–600 mg/dL).')
      return
    }
    onSaveVital(activeProfile.id, {
      date: vitalForm.date || todayIso,
      systolic: sys,
      diastolic: dia,
      glucose: glu,
      cholesterol: Number(vitalForm.cholesterol) || 180,
      uricAcid: Number(vitalForm.uricAcid) || 5.5,
      weight: Number(vitalForm.weight) || activeProfile.weightKg,
      location: vitalForm.location.trim() || 'Cek Mandiri di Rumah',
    })
    setVitalSaved(true)
  }

  // --- TAB 3: BOOKING CEK PREVENTIF STATE ---
  const [selectedPartnerId, setSelectedPartnerId] = useState(PARTNERS[0].id)
  const selectedPartner = PARTNERS.find((p) => p.id === selectedPartnerId) || PARTNERS[0]
  const partnerPackages = CHECKUP_PACKAGES.filter((pkg) => selectedPartner.availablePackages.includes(pkg.id))
  const partnerTimeSlots = selectedPartner.timeSlots || ['08:00 WIB', '09:00 WIB', '10:30 WIB']

  const [selectedPackageId, setSelectedPackageId] = useState(partnerPackages[0]?.id || CHECKUP_PACKAGES[0].id)
  const selectedPackage =
    partnerPackages.find((pkg) => pkg.id === selectedPackageId) || partnerPackages[0] || CHECKUP_PACKAGES[0]

  const paymentOptions = isKader ? ['Subsidi Kas Posbindu', 'QRIS', 'Bayar di Apotek'] : ['QRIS', 'Bayar di Apotek']

  const [bookingProfileId, setBookingProfileId] = useState(activeProfile.id)
  const [bookingDate, setBookingDate] = useState(() => getRelativeIsoDate(2))
  const [bookingTime, setBookingTime] = useState(partnerTimeSlots[0])
  const [paymentMethod, setPaymentMethod] = useState(paymentOptions[0])
  const [redeemPoints, setRedeemPoints] = useState(0)
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  useEffect(() => {
    setBookingProfileId(activeProfile.id)
  }, [activeProfile.id])

  useEffect(() => {
    setConfirmedBooking(null)
    setScreeningResult(null)
    setVitalSaved(false)
    setRedeemPoints(0)
    setShowAddForm(false)
    setPaymentMethod(isKader ? 'Subsidi Kas Posbindu' : 'QRIS')
    setNewProfileForm((prev) => ({
      ...prev,
      relation: isKader ? 'Warga RT 02/RW 01 Kajen' : 'Nenek / Kakek',
    }))
  }, [account.id, isKader])

  useEffect(() => {
    if (redeemPoints > account.points) {
      setRedeemPoints(0)
    }
  }, [account.points, redeemPoints])

  const handleSelectPartner = (partnerId) => {
    setSelectedPartnerId(partnerId)
    const p = PARTNERS.find((item) => item.id === partnerId)
    if (p) {
      setSelectedPackageId(p.availablePackages[0])
      const slots = p.timeSlots || ['08:00 WIB', '09:00 WIB']
      setBookingTime(slots[0])
      if (p.isSocial) {
        setRedeemPoints(0)
        setPaymentMethod('Program Sosial')
      } else if (paymentMethod === 'Program Sosial') {
        setPaymentMethod(isKader ? 'Subsidi Kas Posbindu' : 'QRIS')
      }
    }
    setConfirmedBooking(null)
  }

  const effectiveRedeemPoints =
    selectedPackage.price === 0 || redeemPoints > account.points ? 0 : redeemPoints
  const discountAmount =
    selectedPackage.price === 0 ? 0 : effectiveRedeemPoints === 180 ? 10000 : effectiveRedeemPoints === 100 ? 5000 : 0
  const finalPrice = Math.max(0, selectedPackage.price - discountAmount)

  const handleConfirmBooking = (e) => {
    e.preventDefault()
    const targetProf = account.profiles.find((p) => p.id === bookingProfileId) || activeProfile
    const validTime = partnerTimeSlots.includes(bookingTime) ? bookingTime : partnerTimeSlots[0]
    const created = onCreateBooking({
      profileId: targetProf.id,
      profileName: targetProf.name,
      partnerId: selectedPartner.id,
      partnerName: selectedPartner.name,
      packageName: selectedPackage.name,
      date: bookingDate || todayIso,
      time: validTime,
      basePrice: selectedPackage.price,
      pointsUsed: effectiveRedeemPoints,
      discount: discountAmount,
      totalPrice: finalPrice,
      paymentMethod: selectedPackage.price === 0 ? 'Program Sosial' : paymentMethod,
    })
    setConfirmedBooking(created)
    setRedeemPoints(0)
  }

  // --- TAB 5: TAMBAH PROFIL KELUARGA / WARGA ---
  const [showAddForm, setShowAddForm] = useState(false)
  const [newProfileForm, setNewProfileForm] = useState({
    name: '',
    relation: isKader ? 'Warga RT 02/RW 01 Kajen' : 'Nenek / Kakek',
    age: '56',
    gender: 'Perempuan',
    heightCm: '156',
    weightKg: '60',
    hasSmartphone: false,
    note: 'Pantauan rutin preventif keluarga/desa',
  })

  const handleCreateProfile = (e) => {
    e.preventDefault()
    if (!newProfileForm.name.trim()) return
    if (isAtProfileLimit) {
      setShowAddForm(false)
      onOpenPlanModal?.()
      return
    }
    onAddProfile({
      name: newProfileForm.name.trim(),
      relation: newProfileForm.relation.trim() || (isKader ? 'Warga Binaan' : 'Anggota Keluarga'),
      age: Number(newProfileForm.age) || 50,
      gender: newProfileForm.gender,
      heightCm: Math.max(100, Math.min(220, Number(newProfileForm.heightCm) || 160)),
      weightKg: Math.max(25, Math.min(180, Number(newProfileForm.weightKg) || 60)),
      hasSmartphone: newProfileForm.hasSmartphone,
      note: newProfileForm.note.trim() || 'Profil baru untuk pemantauan preventif',
    })
    setNewProfileForm({
      name: '',
      relation: isKader ? 'Warga RT 02/RW 01 Kajen' : 'Anggota Keluarga',
      age: '55',
      gender: 'Perempuan',
      heightCm: '156',
      weightKg: '60',
      hasSmartphone: false,
      note: '',
    })
    setShowAddForm(false)
  }

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in">
      {/* Header & Active Profile Strip */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Halaman Layanan Preventif</h2>
            <p className="text-xs text-slate-500">
              5 fitur utama CegahDini aktif untuk profil:{' '}
              <strong className="text-teal-700">{activeProfile.name}</strong> ({activeProfile.relation})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="service-profile-select" className="text-[11px] font-bold text-slate-500 shrink-0">
              Ganti Profil:
            </label>
            <select
              id="service-profile-select"
              name="activeProfile"
              value={activeProfile.id}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="w-full sm:w-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-teal-500 focus:outline-none"
            >
              {account.profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.age} thn)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5 Service Sub-Tabs synced with URL */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {serviceTabs.map((tab) => {
            const Icon = tab.icon
            const active = activeSubTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSubTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* ================= TAB 1: SKRINING RISIKO 2 MENIT ================= */}
      {activeSubTab === 'skrining' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleRunScreening}
            className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-4"
          >
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                <ShieldCheck className="h-3.5 w-3.5" /> Fitur 1 · Skrining Risiko PTM (Gratis + 25 Poin)
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                Cek Skor Risiko Hipertensi &amp; Diabetes — {activeProfile.name}
              </h3>
              <p className="text-xs text-slate-500">
                Jawab 7 indikator sederhana untuk mengetahui tingkat risiko awal sebelum muncul gejala.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div>
                <label htmlFor="scr-age" className="block text-xs font-bold text-slate-700 mb-1">
                  Usia (thn)
                </label>
                <input
                  id="scr-age"
                  name="scrAge"
                  type="number"
                  required
                  min="12"
                  max="100"
                  value={screenForm.age}
                  onChange={(e) => setScreenForm({ ...screenForm, age: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-2.5 sm:px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="scr-height" className="block text-xs font-bold text-slate-700 mb-1">
                  Tinggi (cm)
                </label>
                <input
                  id="scr-height"
                  name="scrHeight"
                  type="number"
                  required
                  min="100"
                  max="220"
                  value={screenForm.height}
                  onChange={(e) => setScreenForm({ ...screenForm, height: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-2.5 sm:px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="scr-weight" className="block text-xs font-bold text-slate-700 mb-1">
                  Berat (kg)
                </label>
                <input
                  id="scr-weight"
                  name="scrWeight"
                  type="number"
                  required
                  min="25"
                  max="180"
                  value={screenForm.weight}
                  onChange={(e) => setScreenForm({ ...screenForm, weight: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-2.5 sm:px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Live BMI Preview */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-1.5 text-xs">
              <span className="text-slate-600 font-medium">Kalkulasi IMT Otomatis:</span>
              <span className="font-extrabold text-teal-800 tabular-nums">
                {liveBmi.value || '-'} ({liveBmi.category})
              </span>
            </div>

            {/* Lifestyle & Risk Indicator Choices */}
            {[
              {
                key: 'familyHistory',
                label: 'Ada riwayat keluarga (orang tua/saudara) hipertensi atau diabetes?',
                options: [
                  { value: 'tidak', label: 'Tidak ada' },
                  { value: 'tidak_tahu', label: 'Tidak tahu pasti' },
                  { value: 'ya', label: 'Ya, ada' },
                ],
              },
              {
                key: 'dietHabit',
                label: 'Seberapa sering konsumsi minuman manis, makanan asin, atau gorengan?',
                options: [
                  { value: 'jarang', label: 'Jarang (Sesuai G4G1L5)' },
                  { value: 'kadang', label: 'Kadang (3–4x/minggu)' },
                  { value: 'sering', label: 'Hampir tiap hari' },
                ],
              },
              {
                key: 'activity',
                label: 'Kebiasaan aktivitas fisik / olahraga (jalan kaki ≥ 25 menit)?',
                options: [
                  { value: 'rutin', label: 'Rutin ≥ 3x/minggu' },
                  { value: 'sedang', label: '1–2x/minggu' },
                  { value: 'jarang', label: 'Jarang / duduk lama' },
                ],
              },
              {
                key: 'smoking',
                label: 'Kebiasaan merokok atau paparan asap rokok di rumah?',
                options: [
                  { value: 'tidak', label: 'Tidak merokok' },
                  { value: 'pasif', label: 'Perokok pasif / kadang' },
                  { value: 'aktif', label: 'Perokok aktif' },
                ],
              },
              {
                key: 'mildSymptoms',
                label: 'Sering merasa pusing tengkuk, cepat lelah, atau sering haus di malam hari?',
                options: [
                  { value: 'tidak', label: 'Tidak ada keluhan' },
                  { value: 'ya', label: 'Ya, kadang/sering' },
                ],
              },
            ].map((q) => (
              <fieldset key={q.key}>
                <legend className="block text-xs font-bold text-slate-800 mb-1.5">{q.label}</legend>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt) => {
                    const selected = screenForm[q.key] === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setScreenForm({ ...screenForm, [q.key]: opt.value })}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                          selected
                            ? 'border-teal-600 bg-teal-50 text-teal-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}

            <button
              type="submit"
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
            >
              Hitung Skor Risiko &amp; Simpan ke Dashboard (+25 Poin)
            </button>
          </form>

          {/* Screening Result Panel */}
          <div className="lg:col-span-5 space-y-4">
            {screeningResult ? (
              <div className="rounded-2xl border-2 border-teal-200 bg-white p-5 shadow-sm animate-fade-in">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Hasil Skrining Terbaru</span>
                  <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${screeningResult.badgeClass}`}>
                    {screeningResult.level}
                  </span>
                </div>

                <div className="mt-4 flex items-end gap-3">
                  <span className="text-5xl font-extrabold tabular-nums text-slate-900">{screeningResult.score}</span>
                  <div className="pb-1">
                    <p className="text-xs font-bold text-slate-500">Skor Risiko / 100</p>
                    <p className="text-xs font-semibold text-slate-700">
                      IMT: {screeningResult.bmi.value} ({screeningResult.bmi.category})
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed">{screeningResult.summary}</p>

                <div className="mt-4 space-y-2">
                  <p className="text-xs font-extrabold text-slate-900">Rekomendasi Langkah Preventif:</p>
                  {screeningResult.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeSubTab('booking')}
                    className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 text-xs font-bold text-white transition cursor-pointer"
                  >
                    Lanjut Booking Cek Fisik di Mitra Lokal
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('dashboard')}
                    className="w-full rounded-xl border border-slate-200 hover:bg-slate-50 py-2.5 text-xs font-bold text-slate-700 transition cursor-pointer"
                  >
                    Lihat Pembaruan di Dashboard
                  </button>
                </div>

                <p className="mt-3 text-[11px] text-slate-500 flex items-start gap-1.5">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  Hasil ini merupakan skrining preventif awal, bukan diagnosis medis resmi dokter.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-3">
                <h4 className="text-sm font-extrabold text-slate-900">Mengapa Skrining Dini Penting?</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Berdasarkan survei validasi CegahDini (N=25), <strong>64% masyarakat</strong> belum pernah atau
                  jarang cek kesehatan ringan karena merasa belum ada keluhan. Skrining 2 menit ini membantu mendeteksi
                  faktor risiko lebih awal agar pencegahan bisa dimulai dari pola makan harian dan cek fisik terjangkau.
                </p>
                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-emerald-800">
                    0 – 34
                    <br />
                    Risiko Rendah
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-amber-800">
                    35 – 64
                    <br />
                    Waspada
                  </div>
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-800">
                    65 – 100
                    <br />
                    Risiko Tinggi
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: CATAT VITAL BERKALA ================= */}
      {activeSubTab === 'tracker' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSaveVital}
            className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-4"
          >
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                <Activity className="h-3.5 w-3.5" /> Fitur 2 · Pencatatan Vital Berkala (+15 Poin)
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                Simpan Hasil Ukur — {activeProfile.name}
              </h3>
              <p className="text-xs text-slate-500">
                Tidak perlu lagi takut struk kertas hilang. Data langsung masuk ke grafik tren Dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="vital-date" className="block text-xs font-bold text-slate-700 mb-1">
                  Tanggal Pengukuran
                </label>
                <input
                  id="vital-date"
                  name="vitalDate"
                  type="date"
                  value={vitalForm.date}
                  onChange={(e) => setVitalForm({ ...vitalForm, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="vital-location" className="block text-xs font-bold text-slate-700 mb-1">
                  Lokasi Pemeriksaan
                </label>
                <select
                  id="vital-location"
                  name="vitalLocation"
                  value={vitalForm.location}
                  onChange={(e) => setVitalForm({ ...vitalForm, location: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                >
                  {vitalLocations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="vital-sys" className="block text-xs font-bold text-slate-700 mb-1">
                  Sistolik (mmHg)
                </label>
                <input
                  id="vital-sys"
                  name="systolic"
                  type="number"
                  min="70"
                  max="250"
                  value={vitalForm.systolic}
                  onChange={(e) => setVitalForm({ ...vitalForm, systolic: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="vital-dia" className="block text-xs font-bold text-slate-700 mb-1">
                  Diastolik (mmHg)
                </label>
                <input
                  id="vital-dia"
                  name="diastolic"
                  type="number"
                  min="40"
                  max="150"
                  value={vitalForm.diastolic}
                  onChange={(e) => setVitalForm({ ...vitalForm, diastolic: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label htmlFor="vital-glucose" className="block text-xs font-bold text-slate-700 mb-1">
                  Gula Darah GDS (mg/dL)
                </label>
                <input
                  id="vital-glucose"
                  name="glucose"
                  type="number"
                  min="40"
                  max="600"
                  value={vitalForm.glucose}
                  onChange={(e) => setVitalForm({ ...vitalForm, glucose: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="vital-cholesterol" className="block text-xs font-bold text-slate-700 mb-1">
                  Kolesterol (mg/dL)
                </label>
                <input
                  id="vital-cholesterol"
                  name="cholesterol"
                  type="number"
                  min="80"
                  max="400"
                  value={vitalForm.cholesterol}
                  onChange={(e) => setVitalForm({ ...vitalForm, cholesterol: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="vital-uric" className="block text-xs font-bold text-slate-700 mb-1">
                  Asam Urat (mg/dL)
                </label>
                <input
                  id="vital-uric"
                  name="uricAcid"
                  type="number"
                  step="0.1"
                  min="1"
                  max="15"
                  value={vitalForm.uricAcid}
                  onChange={(e) => setVitalForm({ ...vitalForm, uricAcid: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="vital-weight" className="block text-xs font-bold text-slate-700 mb-1">
                  Berat Badan (kg)
                </label>
                <input
                  id="vital-weight"
                  name="weight"
                  type="number"
                  step="0.5"
                  min="25"
                  max="180"
                  value={vitalForm.weight}
                  onChange={(e) => setVitalForm({ ...vitalForm, weight: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            {vitalError && (
              <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                {vitalError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
            >
              Simpan ke Grafik Tren Dashboard (+15 Poin)
            </button>

            {vitalSaved && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                <span className="font-bold">Catatan vital berhasil disimpan &amp; grafik diperbarui!</span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('dashboard')}
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800 cursor-pointer shrink-0"
                >
                  Lihat Grafik
                </button>
              </div>
            )}
          </form>

          {/* Live Interpretation Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900">Interpretasi Edukatif Otomatis</h4>
              <p className="text-xs text-slate-500">
                Membantu masyarakat awam langsung memahami arti angka hasil cek tanpa bingung.
              </p>

              <div className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-700">
                    Tekanan Darah ({vitalForm.systolic || '-'}/{vitalForm.diastolic || '-'})
                  </span>
                  <span className={`text-xs font-extrabold ${PREVIEW_TONE_TEXT[previewBp.tone] || 'text-teal-700'}`}>
                    {previewBp.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{previewBp.advice || 'Masukkan angka sistolik & diastolik.'}</p>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-700">
                    Gula Darah Sewaktu ({vitalForm.glucose || '-'} mg/dL)
                  </span>
                  <span className={`text-xs font-extrabold ${PREVIEW_TONE_TEXT[previewGl.tone] || 'text-teal-700'}`}>
                    {previewGl.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{previewGl.advice || 'Masukkan angka gula darah sewaktu.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: BOOKING CEK PREVENTIF LOKAL ================= */}
      {activeSubTab === 'booking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Partner & Package Selection */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                <Store className="h-3.5 w-3.5" /> Fitur 3 · Booking Cek Preventif Mitra Lokal (Kajen &amp; Margoyoso)
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                1. Pilih Apotek / Klinik / Posbindu Mitra
              </h3>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PARTNERS.map((partner) => {
                  const selected = partner.id === selectedPartnerId
                  return (
                    <button
                      key={partner.id}
                      type="button"
                      onClick={() => handleSelectPartner(partner.id)}
                      className={`text-left rounded-2xl border-2 p-3.5 transition cursor-pointer ${
                        selected
                          ? 'border-teal-600 bg-teal-50/60 shadow-xs'
                          : 'border-slate-200/80 bg-white hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            partner.isSocial
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {partner.badge}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {partner.rating}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-extrabold text-slate-900">{partner.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-start gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-teal-600" />
                        <span>
                          {partner.address} ({partner.distance})
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {partner.hours}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
              <h3 className="text-base font-extrabold text-slate-900">
                2. Pilih Paket Cek Transparan di {selectedPartner.name}
              </h3>
              <div className="mt-3 space-y-2.5">
                {partnerPackages.map((pkg) => {
                  const selected = pkg.id === selectedPackage.id
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setSelectedPackageId(pkg.id)
                        if (pkg.price === 0) setRedeemPoints(0)
                        setConfirmedBooking(null)
                      }}
                      className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                        selected
                          ? 'border-teal-600 bg-teal-50/50'
                          : 'border-slate-200/80 hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-slate-900">{pkg.name}</span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              {pkg.tag} · {pkg.duration}
                            </span>
                          </div>
                          <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                            {pkg.items.map((it) => (
                              <li key={it} className="inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-teal-600 shrink-0" />
                                {it}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <span className="text-sm sm:text-base font-extrabold tabular-nums text-teal-700 shrink-0">
                          {formatRupiah(pkg.price)}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Booking Checkout / Confirmation Card */}
          <div className="lg:col-span-5">
            {confirmedBooking ? (
              <div className="rounded-2xl border-2 border-emerald-400 bg-white p-5 shadow-md space-y-4 animate-fade-in">
                <div className="text-center">
                  <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h4 className="mt-2 text-base font-extrabold text-slate-900">Booking Preventif Berhasil!</h4>
                  <p className="text-xs text-slate-500">Tunjukkan kode E-Tiket berikut saat tiba di lokasi mitra.</p>
                </div>

                <div className="rounded-2xl bg-teal-950 text-white p-4 text-center">
                  <QrCode className="h-14 w-14 mx-auto text-emerald-300" />
                  <p className="mt-2 text-xs text-teal-200 uppercase tracking-wider">Kode Booking Digital</p>
                  <p className="text-2xl font-extrabold tracking-widest tabular-nums">{confirmedBooking.code}</p>
                </div>

                <div className="space-y-1.5 text-xs border-y border-slate-100 py-3">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Profil Pasien</span>
                    <span className="font-bold text-slate-900">{confirmedBooking.profileName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Mitra Lokasi</span>
                    <span className="font-bold text-slate-900 text-right">{confirmedBooking.partnerName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Paket Cek</span>
                    <span className="font-bold text-slate-900 text-right">{confirmedBooking.packageName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Jadwal</span>
                    <span className="font-bold text-teal-700">
                      {formatDateIndo(confirmedBooking.date)} · {confirmedBooking.time}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-slate-100 text-sm">
                    <span className="font-bold text-slate-700">Total Bayar</span>
                    <span className="font-extrabold text-teal-700 tabular-nums">
                      {formatRupiah(confirmedBooking.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('riwayat')}
                    className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Lihat di Riwayat Transaksi
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="w-full rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Buat Booking Lain
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleConfirmBooking}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-4 lg:sticky lg:top-20"
              >
                <h3 className="text-base font-extrabold text-slate-900">3. Ringkasan &amp; Jadwal Booking</h3>

                <div>
                  <label htmlFor="bk-profile" className="block text-xs font-bold text-slate-700 mb-1">
                    Untuk Siapa Cek Ini?
                  </label>
                  <select
                    id="bk-profile"
                    name="bookingProfile"
                    value={bookingProfileId}
                    onChange={(e) => setBookingProfileId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-teal-500 focus:outline-none"
                  >
                    {account.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.relation}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-date" className="block text-xs font-bold text-slate-700 mb-1">
                      Tanggal
                    </label>
                    <input
                      id="bk-date"
                      name="bookingDate"
                      type="date"
                      required
                      min={todayIso}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-time" className="block text-xs font-bold text-slate-700 mb-1">
                      Jam Kunjungan ({selectedPartner.isSocial ? 'Pagi Posbindu' : 'Jam Mitra'})
                    </label>
                    <select
                      id="bk-time"
                      name="bookingTime"
                      value={partnerTimeSlots.includes(bookingTime) ? bookingTime : partnerTimeSlots[0]}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold focus:border-teal-500 focus:outline-none"
                    >
                      {partnerTimeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedPackage.price > 0 && (
                  <>
                    <div>
                      <span className="block text-xs font-bold text-slate-700 mb-1">
                        Tukar Poin Sehat (Saldo: {account.points} Poin)
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { pts: 0, top: 'Normal', sub: 'Tanpa Poin' },
                          { pts: 100, top: '100 Poin', sub: '-Rp5.000' },
                          { pts: 180, top: '180 Poin', sub: '-Rp10.000' },
                        ].map((opt) => {
                          const disabled = opt.pts > account.points
                          const active = effectiveRedeemPoints === opt.pts
                          return (
                            <button
                              key={opt.pts}
                              type="button"
                              disabled={disabled}
                              onClick={() => setRedeemPoints(opt.pts)}
                              className={`rounded-xl border px-1.5 py-2 text-center leading-tight transition ${
                                disabled
                                  ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed'
                                  : active
                                    ? 'border-amber-500 bg-amber-50 text-amber-900 cursor-pointer'
                                    : 'border-slate-200 text-slate-600 hover:border-amber-300 cursor-pointer'
                              }`}
                            >
                              <span className="block text-[11px] font-extrabold">{opt.top}</span>
                              <span className="block text-[10px] font-semibold opacity-80">{opt.sub}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-slate-700 mb-1">Metode Pembayaran</span>
                      <div className={`grid gap-2 ${paymentOptions.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'}`}>
                        {paymentOptions.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setPaymentMethod(m)}
                            className={`rounded-xl border px-2 py-2 text-xs font-bold transition cursor-pointer ${
                              paymentMethod === m
                                ? 'border-teal-600 bg-teal-50 text-teal-800'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Price Breakdown */}
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Harga Paket</span>
                    <span className="font-bold tabular-nums">{formatRupiah(selectedPackage.price)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Diskon Poin Sehat ({effectiveRedeemPoints} poin)</span>
                      <span className="font-bold tabular-nums">-{formatRupiah(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                    <span className="font-extrabold text-slate-900">Total Bayar</span>
                    <span className="font-extrabold text-teal-700 tabular-nums">{formatRupiah(finalPrice)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
                >
                  <Calendar className="h-4 w-4" />
                  Konfirmasi Booking Cek Preventif
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 4: TANTANGAN SEHAT, G4G1L5 & POIN ================= */}
      {activeSubTab === 'tantangan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Daily Missions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    <Flame className="h-3.5 w-3.5" /> Fitur 4 · Tantangan Sehat &amp; Poin Sehat
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1.5">Misi Kebiasaan Preventif Hari Ini</h3>
                </div>
                <div className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-right">
                  <p className="text-[10px] font-bold text-teal-700 uppercase">Saldo Poin</p>
                  <p className="text-base font-extrabold tabular-nums text-teal-900">{account.points} Poin</p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {DAILY_CHALLENGES.map((ch) => {
                  const done = account.completedChallenges.includes(ch.id)
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => onToggleChallenge(ch)}
                      className={`w-full text-left rounded-2xl border-2 p-3.5 flex items-start justify-between gap-3 transition cursor-pointer ${
                        done
                          ? 'border-emerald-400 bg-emerald-50/70'
                          : 'border-slate-200/80 bg-white hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-0.5 h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${
                            done
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                            {ch.category}
                          </span>
                          <p className={`text-sm font-bold ${done ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                            {ch.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">{ch.tip}</p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                          done ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        +{ch.points} Poin
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Reward Vouchers */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-500" />
                Tukar Poin Sehat Jadi Potongan Cek Preventif
              </h4>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {REWARD_VOUCHERS.map((v) => {
                  const enough = account.points >= v.cost
                  return (
                    <div
                      key={v.id}
                      className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 flex flex-col justify-between"
                    >
                      <div>
                        <span className="rounded-md bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                          {v.cost} Poin Sehat
                        </span>
                        <p className="mt-2 text-sm font-extrabold text-slate-900">{v.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{v.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeSubTab('booking')}
                        className={`mt-3 w-full rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                          enough ? 'bg-teal-600 hover:bg-teal-700 text-white' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {enough ? 'Pakai Saat Booking Cek' : `Butuh ${v.cost - account.points} Poin Lagi`}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Local Nutrition Guide */}
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Utensils className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">Panduan Gizi Lokal Terjangkau</h4>
                  <p className="text-xs text-slate-500">Berbasis bahan pasar lokal &amp; aturan G4G1L5 Kemenkes</p>
                </div>
              </div>

              <div className="space-y-3">
                {LOCAL_NUTRITION_GUIDES.map((g) => (
                  <div key={g.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {g.badge}
                    </span>
                    <p className="mt-1.5 text-sm font-extrabold text-slate-900">{g.title}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{g.summary}</p>
                    <p className="text-[11px] font-semibold text-teal-800 mt-2 bg-teal-50 rounded-lg px-2.5 py-1.5 border border-teal-100">
                      {g.swap}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: MODE PANTAU KELUARGA & KADER ================= */}
      {activeSubTab === 'keluarga' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-teal-50 to-emerald-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-indigo-600 p-2.5 text-white shrink-0">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                  Fitur 5 · Solusi Inklusif Dampak Sosial
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {isKader
                    ? 'Daftar Warga Binaan Posbindu PTM Desa Kajen'
                    : 'Mode Pantau Keluarga (Orang Tua / Lansia Tanpa Smartphone)'}
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                  Menjawab tantangan kesenjangan digital: orang tua/lansia yang tidak memiliki smartphone tetap bisa
                  memiliki rekam riwayat tensi, gula darah, skor risiko, dan pengingat cek melalui satu akun{' '}
                  {isKader ? 'Kader Posbindu' : 'keluarga'}.
                </p>
                {!isKader && (
                  <div className="mt-2 inline-flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                        account.isPlus
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      Kuota Profil: {account.profiles.length} / {maxFamilyProfiles}{' '}
                      ({account.isPlus ? 'CegahDini Plus' : 'Gratis'})
                    </span>
                    {!account.isPlus && (
                      <button
                        type="button"
                        onClick={onOpenPlanModal}
                        className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800 hover:underline cursor-pointer"
                      >
                        <Crown className="h-3.5 w-3.5 text-amber-600" />
                        Perluas ke 5 Profil
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (isAtProfileLimit && !account.isPlus) {
                  onOpenPlanModal?.()
                  return
                }
                if (isAtProfileLimit && account.isPlus) return
                setShowAddForm(!showAddForm)
              }}
              disabled={isAtProfileLimit && account.isPlus}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xs transition shrink-0 ${
                isAtProfileLimit && !account.isPlus
                  ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                  : isAtProfileLimit && account.isPlus
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
              }`}
            >
              {isAtProfileLimit && !account.isPlus ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Upgrade Plus untuk Tambah (3/3)
                </>
              ) : isAtProfileLimit && account.isPlus ? (
                <>Kuota Maksimal (5/5)</>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  {showAddForm ? 'Tutup Form' : isKader ? 'Tambah Warga Baru' : 'Tambah Anggota Keluarga'}
                </>
              )}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateProfile}
              className="rounded-2xl border-2 border-teal-200 bg-white p-4 sm:p-5 shadow-sm space-y-4 animate-fade-in"
            >
              <h4 className="text-sm font-extrabold text-slate-900">
                Tambah Profil {isKader ? 'Warga Binaan Posbindu' : 'Anggota Keluarga'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="np-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    id="np-name"
                    name="newProfileName"
                    type="text"
                    required
                    value={newProfileForm.name}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, name: e.target.value })}
                    placeholder="Contoh: Mbah Sulastri"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="np-relation" className="block text-xs font-bold text-slate-700 mb-1">
                    {isKader ? 'Alamat RT / RW' : 'Hubungan Keluarga'}
                  </label>
                  <input
                    id="np-relation"
                    name="newProfileRelation"
                    type="text"
                    value={newProfileForm.relation}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, relation: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="np-age" className="block text-xs font-bold text-slate-700 mb-1">
                      Usia (thn)
                    </label>
                    <input
                      id="np-age"
                      name="newProfileAge"
                      type="number"
                      required
                      min="10"
                      max="100"
                      value={newProfileForm.age}
                      onChange={(e) => setNewProfileForm({ ...newProfileForm, age: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="np-gender" className="block text-xs font-bold text-slate-700 mb-1">
                      Gender
                    </label>
                    <select
                      id="np-gender"
                      name="newProfileGender"
                      value={newProfileForm.gender}
                      onChange={(e) => setNewProfileForm({ ...newProfileForm, gender: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-2 py-2 text-sm focus:border-teal-500 focus:outline-none"
                    >
                      <option>Perempuan</option>
                      <option>Laki-laki</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="np-height" className="block text-xs font-bold text-slate-700 mb-1">
                    Tinggi (cm)
                  </label>
                  <input
                    id="np-height"
                    name="newProfileHeight"
                    type="number"
                    required
                    min="100"
                    max="220"
                    value={newProfileForm.heightCm}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, heightCm: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="np-weight" className="block text-xs font-bold text-slate-700 mb-1">
                    Berat (kg)
                  </label>
                  <input
                    id="np-weight"
                    name="newProfileWeight"
                    type="number"
                    required
                    min="25"
                    max="180"
                    value={newProfileForm.weightKg}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, weightKg: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="np-note" className="block text-xs font-bold text-slate-700 mb-1">
                    Catatan Kesehatan Singkat
                  </label>
                  <input
                    id="np-note"
                    name="newProfileNote"
                    type="text"
                    value={newProfileForm.note}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, note: e.target.value })}
                    placeholder="Riwayat tensi / gula darah"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <label
                htmlFor="np-no-smartphone"
                className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <input
                  id="np-no-smartphone"
                  name="noSmartphone"
                  type="checkbox"
                  checked={!newProfileForm.hasSmartphone}
                  onChange={(e) => setNewProfileForm({ ...newProfileForm, hasSmartphone: !e.target.checked })}
                  className="h-4 w-4 rounded accent-teal-600"
                />
                Tidak memiliki smartphone / tidak terbiasa memakai aplikasi (dikelola penuh dari akun ini)
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Simpan Profil Baru
              </button>
            </form>
          )}

          {/* Profiles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {account.profiles.map((prof) => {
              const risk = getRiskMeta(prof.riskScore)
              const lastV =
                prof.vitals && prof.vitals.length > 0
                  ? [...prof.vitals].sort((a, b) => new Date(b.date) - new Date(a.date))[0]
                  : null
              const isSelected = prof.id === activeProfile.id

              return (
                <div
                  key={prof.id}
                  className={`rounded-2xl border-2 bg-white p-4 shadow-xs flex flex-col justify-between ${
                    isSelected ? 'border-teal-500' : 'border-slate-200/80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">{prof.name}</h4>
                        <p className="text-xs text-slate-500">
                          {prof.relation} · {prof.age} thn · {prof.gender}
                        </p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${risk.badgeClass}`}>
                        Skor {prof.riskScore} ({risk.shortLabel})
                      </span>
                    </div>

                    {!prof.hasSmartphone && (
                      <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 text-[10px] font-bold text-amber-800">
                        <Smartphone className="h-3 w-3" />
                        {prof.managedByLabel}
                      </div>
                    )}

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-500">Tensi Terakhir</p>
                        <p className="font-extrabold tabular-nums text-slate-900">
                          {lastV ? `${lastV.systolic}/${lastV.diastolic} mmHg` : 'Belum ada'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500">Gula Darah</p>
                        <p className="font-extrabold tabular-nums text-slate-900">
                          {lastV ? `${lastV.glucose} mg/dL` : 'Belum ada'}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs text-slate-600">{prof.note}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(prof.id)
                        onNavigateTab('dashboard')
                      }}
                      className="flex-1 rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 text-xs font-bold text-white cursor-pointer"
                    >
                      Pantau di Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(prof.id)
                        setBookingProfileId(prof.id)
                        onChangeSubTab('booking')
                      }}
                      className="rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-3 py-2.5 text-xs font-bold text-teal-800 cursor-pointer"
                    >
                      Booking Cek
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
