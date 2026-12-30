import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  Loader2,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react'
import { formatDateIndo, formatRupiah } from '../utils/healthUtils'

const PLUS_PLANS = [
  {
    id: 'monthly',
    label: 'Bulanan',
    price: 19000,
    periodLabel: '/ bulan',
    durationDays: 30,
    badge: 'Fleksibel',
    desc: 'Cocok untuk coba pantau rutin 1 bulan',
  },
  {
    id: 'yearly',
    label: 'Tahunan',
    price: 180000,
    periodLabel: '/ tahun',
    durationDays: 365,
    badge: 'Hemat 21% (Rp48rb)',
    desc: 'Setara Rp15.000/bulan untuk 1 tahun penuh',
  },
]

const PAYMENT_METHODS = [
  {
    id: 'QRIS',
    label: 'QRIS (Semua Bank & E-Wallet)',
    icon: QrCode,
    hint: 'Scan QR CegahDini Merchant · verifikasi instan',
  },
  {
    id: 'E-Wallet (GoPay / DANA / OVO)',
    label: 'E-Wallet (GoPay / DANA / OVO)',
    icon: Wallet,
    hint: 'Terhubung langsung ke nomor WhatsApp akun Anda',
  },
  {
    id: 'Virtual Account Bank',
    label: 'Virtual Account (BRI / BCA / Mandiri)',
    icon: Building2,
    hint: 'No. VA Simulasi: 8808-0857-2910-4412',
  },
]

export default function PlusPlanModal({
  open,
  account,
  onClose,
  onActivatePlus,
  onCancelPlus,
  onNavigateTab,
  onNavigateService,
}) {
  const [step, setStep] = useState('compare') // 'compare' | 'checkout' | 'success'
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [paymentMethod, setPaymentMethod] = useState('QRIS')
  const [processing, setProcessing] = useState(false)
  const [latestInvoice, setLatestInvoice] = useState(null)

  useEffect(() => {
    if (!open) return
    setStep(account?.isPlus ? 'active' : 'compare')
    setProcessing(false)
    setLatestInvoice(null)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !processing) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!open || !account) return null

  const selectedPlan = PLUS_PLANS.find((p) => p.id === billingCycle) || PLUS_PLANS[0]
  const activeSub = account.subscription || null

  const handleConfirmPayment = () => {
    setProcessing(true)
    window.setTimeout(() => {
      const invoice = onActivatePlus({
        billingCycle: selectedPlan.id,
        planName: `CegahDini Plus (${selectedPlan.label})`,
        price: selectedPlan.price,
        durationDays: selectedPlan.durationDays,
        paymentMethod,
      })
      setLatestInvoice(invoice)
      setProcessing(false)
      setStep('success')
    }, 650)
  }

  return createPortal(
    <div
      onClick={() => !processing && onClose()}
      className="no-print fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4 animate-fade-in"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500 shrink-0" />
              {step === 'compare' && 'Paket Layanan CegahDini'}
              {step === 'checkout' && 'Simulasi Pembayaran CegahDini Plus'}
              {step === 'success' && 'Pembayaran Berhasil · Plus Aktif!'}
              {step === 'active' && 'Status Langganan CegahDini Plus'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {step === 'compare' &&
                'Fitur pencegahan inti selamanya gratis; Plus membuka kenyamanan pantau keluarga besar.'}
              {step === 'checkout' &&
                'Mode simulasi pembayaran untuk pengujian UAS — tidak memotong saldo nyata.'}
              {step === 'success' &&
                'Seluruh fitur Plus langsung terbuka dan bukti langganan tersimpan di Riwayat.'}
              {step === 'active' &&
                'Akun keluarga Anda sedang menikmati seluruh keuntungan CegahDini Plus.'}
            </p>
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            aria-label="Tutup Modal Paket"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ================= STEP 1: PERBANDINGAN PAKET ================= */}
        {step === 'compare' && (
          <>
            {/* Billing Cycle Switcher */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
              {PLUS_PLANS.map((plan) => {
                const active = billingCycle === plan.id
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setBillingCycle(plan.id)}
                    className={`rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                      active ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold">{plan.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          plan.id === 'yearly'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-teal-700 tabular-nums mt-0.5">
                      {formatRupiah(plan.price)}{' '}
                      <span className="text-[10px] font-semibold text-slate-500">{plan.periodLabel}</span>
                    </p>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Free Plan */}
              <div className="rounded-2xl border-2 border-teal-600 bg-teal-50/35 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-teal-100 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                      Gratis Selamanya
                    </span>
                    <span className="text-[10px] font-bold text-teal-700">Paket Saat Ini</span>
                  </div>
                  <p className="mt-2 text-xl font-extrabold text-slate-900">Rp0</p>
                  <ul className="mt-3 space-y-2 text-xs text-slate-600">
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                      Skrining Risiko PTM 2 Menit &amp; IMT
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                      Grafik Vital, G4G1L5 &amp; Booking Mitra
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                      Mode Pantau Keluarga (maks. <strong>3 profil</strong>)
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                      Pratinjau Ringkasan &amp; Kirim WA manual
                    </li>
                  </ul>
                </div>
              </div>

              {/* Plus Plan */}
              <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/40 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                      CegahDini Plus
                    </span>
                    <span className="text-[10px] font-bold text-amber-800">+30 Poin Bonus</span>
                  </div>
                  <p className="mt-2 text-xl font-extrabold text-slate-900 tabular-nums">
                    {formatRupiah(selectedPlan.price)}{' '}
                    <span className="text-xs font-semibold text-slate-500">{selectedPlan.periodLabel}</span>
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-slate-700">
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      Semua fitur Gratis Selamanya
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      Pantau hingga <strong>5 anggota keluarga</strong> (non-HP)
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <strong>Cetak / Simpan PDF</strong> Laporan Kontrol Dokter
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <strong>Notifikasi Pengingat WA Otomatis</strong> H-3 &amp; H-1
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
            >
              Lanjut Pembayaran ({formatRupiah(selectedPlan.price)})
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* ================= STEP 2: CHECKOUT SIMULASI PEMBAYARAN ================= */}
        {step === 'checkout' && (
          <div className="space-y-4">
            {/* Order Summary */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Akun Pembeli</span>
                <span className="font-bold text-slate-900">
                  {account.name} ({account.email})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Paket Dipilih</span>
                <span className="font-extrabold text-amber-800">CegahDini Plus · {selectedPlan.label}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Bonus Aktivasi</span>
                <span className="font-bold text-emerald-700">+30 Poin Sehat</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-extrabold text-slate-900">Total Pembayaran</span>
                <span className="font-extrabold text-teal-700 tabular-nums">{formatRupiah(selectedPlan.price)}</span>
              </div>
            </div>

            {/* Payment Method Picker */}
            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">Pilih Metode Pembayaran</p>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon
                  const active = paymentMethod === pm.id
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`w-full text-left rounded-2xl border-2 p-3 flex items-center gap-3 transition cursor-pointer ${
                        active
                          ? 'border-teal-600 bg-teal-50/60'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900">{pm.label}</p>
                        <p className="text-[11px] text-slate-500">{pm.hint}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Simulated QR / Payment Preview */}
            {paymentMethod === 'QRIS' && (
              <div className="rounded-2xl bg-gradient-to-br from-teal-900 to-emerald-900 p-4 text-white flex items-center gap-4">
                <div className="rounded-xl bg-white p-2.5 text-teal-950 shrink-0">
                  <QrCode className="h-14 w-14" />
                </div>
                <div className="text-xs space-y-1">
                  <span className="rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                    QRIS Simulasi · CegahDini ID
                  </span>
                  <p className="font-extrabold text-sm tabular-nums">{formatRupiah(selectedPlan.price)}</p>
                  <p className="text-teal-100/85 text-[11px] leading-snug">
                    Klik tombol <strong>Bayar Sekarang</strong> di bawah untuk mensimulasikan pembayaran terverifikasi
                    lunas secara instan.
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                disabled={processing}
                onClick={() => setStep('compare')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={handleConfirmPayment}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-70"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memverifikasi Pembayaran...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Bayar Sekarang · Simulasi Lunas ({formatRupiah(selectedPlan.price)})
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 3: BERHASIL / INVOICE DIGITAL ================= */}
        {step === 'success' && latestInvoice && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-center text-white">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
                <CheckCircle2 className="h-7 w-7 text-emerald-200" />
              </div>
              <p className="mt-2 text-base font-extrabold">CegahDini Plus Aktif!</p>
              <p className="text-xs text-teal-100 mt-0.5">
                Invoice <strong>{latestInvoice.code}</strong> · Lunas via {latestInvoice.paymentMethod}
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-300/25 border border-amber-200/40 px-3 py-1 text-[11px] font-bold text-amber-100">
                <Sparkles className="h-3.5 w-3.5" />
                Bonus +30 Poin Sehat ditambahkan ke saldo Anda
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-2">
              <p className="font-extrabold text-slate-900">Fitur Plus yang Kini Langsung Bisa Dipakai:</p>
              <ul className="space-y-1.5 text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    Kuota anggota keluarga meningkat menjadi <strong>maks. 5 profil</strong> ({account.profiles.length}
                    /5)
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    Tombol <strong>Cetak / Simpan PDF Laporan Kontrol Dokter</strong> di Dashboard terbuka penuh
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Pengingat WhatsApp Otomatis (H-3 &amp; H-1)</strong> aktif untuk nomor {account.phone}
                  </span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onNavigateService('keluarga')
                }}
                className="rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 px-3 text-xs font-bold text-white cursor-pointer"
              >
                Coba Tambah Anggota (Kuota 5)
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onNavigateTab('riwayat')
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 py-2.5 px-3 text-xs font-bold text-teal-800 cursor-pointer"
              >
                <ReceiptText className="h-3.5 w-3.5" />
                Lihat Invoice di Riwayat
              </button>
            </div>
          </div>
        )}

        {/* ================= STATUS AKTIF (SAAT MODAL DIBUKA LAGI) ================= */}
        {step === 'active' && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-teal-50/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                  <Crown className="h-3.5 w-3.5" />
                  {activeSub?.planName || 'CegahDini Plus Aktif'}
                </span>
                <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Aktif
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <p className="text-slate-500">Nomor Invoice</p>
                  <p className="font-extrabold text-slate-900 tabular-nums">{activeSub?.code || 'INV-PLUS-AKTIF'}</p>
                </div>
                <div>
                  <p className="text-slate-500">Berlaku Hingga</p>
                  <p className="font-extrabold text-teal-800">
                    {activeSub?.validUntil ? formatDateIndo(activeSub.validUntil) : '30 Hari Aktif'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Kuota Profil Keluarga</p>
                  <p className="font-extrabold text-slate-900">{account.profiles.length} / 5 Profil</p>
                </div>
                <div>
                  <p className="text-slate-500">Pengingat WA Otomatis</p>
                  <p className="font-extrabold text-emerald-700 inline-flex items-center gap-1">
                    <Smartphone className="h-3.5 w-3.5" />
                    {account.waAutoReminder ? 'Aktif (H-3 & H-1)' : 'Nonaktif'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onNavigateService('keluarga')
                }}
                className="rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Kelola 5 Profil Keluarga
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onNavigateTab('dashboard')
                }}
                className="rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 py-2.5 text-xs font-bold text-teal-800 cursor-pointer"
              >
                Cetak PDF &amp; WA di Dashboard
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onCancelPlus()
                setStep('compare')
              }}
              className="w-full rounded-xl border border-slate-200 hover:bg-slate-50 py-2.5 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Nonaktifkan Simulasi &amp; Kembali ke Paket Gratis
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
