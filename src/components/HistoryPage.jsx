import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Activity,
  Award,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Coins,
  Crown,
  MapPin,
  QrCode,
  ReceiptText,
  X,
  XCircle,
} from 'lucide-react'
import { formatDateIndo, formatRupiah, getRiskMeta } from '../utils/healthUtils'

const STATUS_STYLE = {
  Terjadwal: 'bg-sky-50 text-sky-700 border-sky-200',
  Selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Dibatalkan: 'bg-rose-50 text-rose-700 border-rose-200',
}

export default function HistoryPage({
  account,
  activeHistoryTab = 'transaksi',
  onChangeHistoryTab,
  onCompleteBooking,
  onCancelBooking,
  onNavigateService,
  onLogVitalFromBooking,
}) {
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [ticketModal, setTicketModal] = useState(null)

  useEffect(() => {
    if (!ticketModal) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setTicketModal(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [ticketModal])

  const filteredBookings = account.bookings.filter((b) =>
    statusFilter === 'Semua' ? true : b.status === statusFilter,
  )

  const totalSavedDiscount = account.bookings
    .filter((b) => b.status !== 'Dibatalkan')
    .reduce((acc, item) => acc + (item.discount || 0), 0)

  const completedBookingsCount = account.bookings.filter((b) => b.status === 'Selesai').length

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-in">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <ReceiptText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Transaksi Booking</p>
            <p className="text-xl font-extrabold tabular-nums text-slate-900">
              {account.bookings.length}{' '}
              <span className="text-xs font-semibold text-emerald-700">({completedBookingsCount} selesai)</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Coins className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Hemat Poin Sehat</p>
            <p className="text-xl font-extrabold tabular-nums text-slate-900">{formatRupiah(totalSavedDiscount)}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Riwayat Skrining Dini</p>
            <p className="text-xl font-extrabold tabular-nums text-slate-900">
              {account.screenings.length} <span className="text-xs font-semibold text-slate-500">catatan</span>
            </p>
          </div>
        </div>
      </div>

      {/* Section Tabs synced with URL (/riwayat/booking, /riwayat/skrining, /riwayat/poin) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Riwayat Transaksi &amp; Aktivitas</h2>
            <p className="text-xs text-slate-500">
              Catatan transparan booking cek preventif, arsip skrining risiko, dan mutasi Poin Sehat.
            </p>
          </div>
          <div className="grid grid-cols-3 w-full md:w-auto gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
            {[
              { id: 'transaksi', label: 'Booking Cek' },
              { id: 'skrining', label: 'Skrining' },
              { id: 'poin', label: 'Mutasi Poin' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeHistoryTab(t.id)}
                className={`rounded-lg px-2.5 sm:px-3.5 py-2 text-xs font-bold transition cursor-pointer text-center whitespace-nowrap ${
                  activeHistoryTab === t.id ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================= TAB 1: RIWAYAT BOOKING & TRANSAKSI ================= */}
      {activeHistoryTab === 'transaksi' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['Semua', 'Terjadwal', 'Selesai', 'Dibatalkan'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-teal-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigateService('booking')}
              className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
            >
              + Booking Cek Baru
            </button>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-bold text-slate-700">Belum ada transaksi pada filter &quot;{statusFilter}&quot;.</p>
              <button
                type="button"
                onClick={() => onNavigateService('booking')}
                className="mt-3 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
              >
                Buat Booking Cek di Apotek Mitra
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-teal-800">
                          {bk.code}
                        </span>
                        {bk.isSubscription && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                            <Crown className="h-3 w-3" />
                            Langganan Plus
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            STATUS_STYLE[bk.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {bk.isSubscription ? 'Lunas / Aktif' : bk.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDateIndo(bk.date)} · {bk.time}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm sm:text-base font-extrabold text-slate-900">{bk.packageName}</h3>
                      <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                        <span>
                          {bk.partnerName} · Pasien: <strong>{bk.profileName}</strong>
                        </span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-1 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <p className="text-[11px] text-slate-500">{bk.paymentMethod}</p>
                      <div className="text-right">
                        {bk.discount > 0 && (
                          <p className="text-[11px] text-slate-400 line-through tabular-nums">
                            {formatRupiah(bk.basePrice)}
                          </p>
                        )}
                        <p className="text-base font-extrabold tabular-nums text-teal-700">
                          {formatRupiah(bk.totalPrice)}
                        </p>
                        {bk.discount > 0 && (
                          <p className="text-[10px] font-bold text-emerald-700">
                            Hemat {formatRupiah(bk.discount)} ({bk.pointsUsed} Poin)
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Controls */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setTicketModal(bk)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <QrCode className="h-3.5 w-3.5 text-teal-700" />
                        {bk.isSubscription ? 'Lihat Invoice Digital' : 'Lihat E-Tiket'}
                      </button>

                      {bk.status === 'Selesai' && !bk.isSubscription && onLogVitalFromBooking && (
                        <button
                          type="button"
                          onClick={() => onLogVitalFromBooking(bk)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-3 py-2 text-xs font-bold text-teal-800 cursor-pointer"
                        >
                          <Activity className="h-3.5 w-3.5" />
                          Catat Hasil Cek ke Grafik
                        </button>
                      )}
                    </div>

                    {bk.status === 'Terjadwal' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onCompleteBooking(bk.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Tandai Selesai (+20 Poin)
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(bk.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-2 text-xs font-bold text-rose-700 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Batalkan
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: RIWAYAT SKRINING RISIKO ================= */}
      {activeHistoryTab === 'skrining' && (
        <div className="space-y-3">
          {account.screenings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-bold text-slate-700">Belum ada riwayat skrining risiko.</p>
              <button
                type="button"
                onClick={() => onNavigateService('skrining')}
                className="mt-3 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
              >
                Mulai Skrining 2 Menit (+25 Poin)
              </button>
            </div>
          ) : (
            account.screenings.map((scr) => {
              const meta = getRiskMeta(scr.score)
              return (
                <div key={scr.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">{scr.profileName}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                        Skor {scr.score}/100 · {scr.level}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {formatDateIndo(scr.date)} · IMT {scr.bmi}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100 leading-relaxed">
                    <strong>Saran Utama:</strong> {scr.topAdvice}
                  </p>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* ================= TAB 3: MUTASI POIN SEHAT ================= */}
      {activeHistoryTab === 'poin' &&
        (account.pointLogs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-bold text-slate-700">Belum ada riwayat mutasi Poin Sehat.</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
            {account.pointLogs.map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                      log.delta >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <Award className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 break-words">{log.title}</p>
                    <p className="text-[11px] text-slate-500">{formatDateIndo(log.date)}</p>
                  </div>
                </div>
                <span
                  className={`text-sm font-extrabold tabular-nums shrink-0 ${
                    log.delta >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {log.delta >= 0 ? `+${log.delta}` : log.delta} Poin
                </span>
              </div>
            ))}
          </div>
        ))}

      {/* E-Ticket Modal */}
      {ticketModal &&
        createPortal(
          <div
            onClick={() => setTicketModal(null)}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4 animate-fade-in"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <CalendarCheck className="h-5 w-5 text-teal-600" />
                  {ticketModal.isSubscription ? 'Invoice Digital CegahDini Plus' : 'E-Tiket Cek Preventif'}
                </h3>
                <button
                  type="button"
                  onClick={() => setTicketModal(null)}
                  aria-label="Tutup E-Tiket"
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-teal-900 to-emerald-900 p-4 text-center text-white">
                <QrCode className="h-16 w-16 mx-auto text-emerald-300" />
                <p className="mt-1.5 text-[11px] uppercase tracking-widest text-teal-200">
                  {ticketModal.isSubscription ? 'Nomor Invoice Langganan' : 'Kode Verifikasi Mitra'}
                </p>
                <p className="text-2xl font-extrabold tracking-widest tabular-nums">{ticketModal.code}</p>
                <span className="mt-1.5 inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold">
                  Status: {ticketModal.isSubscription ? 'Lunas / Aktif' : ticketModal.status}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Pasien</span>
                  <span className="font-bold text-slate-900">{ticketModal.profileName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Lokasi Mitra</span>
                  <span className="font-bold text-slate-900 text-right">{ticketModal.partnerName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Layanan</span>
                  <span className="font-bold text-slate-900 text-right">{ticketModal.packageName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Jadwal</span>
                  <span className="font-bold text-teal-700">
                    {formatDateIndo(ticketModal.date)} · {ticketModal.time}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-sm">
                  <span className="font-bold text-slate-700">Total ({ticketModal.paymentMethod})</span>
                  <span className="font-extrabold text-teal-700 tabular-nums">
                    {formatRupiah(ticketModal.totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTicketModal(null)}
                className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Tutup E-Tiket
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
