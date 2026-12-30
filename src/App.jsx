import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Award,
  CheckCircle2,
  Crown,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react'
import { DEMO_ACCOUNTS } from './data/mockData'
import { generateBookingCode, getRelativeIsoDate } from './utils/healthUtils'
import {
  buildAppPath,
  getDocumentTitle,
  normalizePathname,
  resolveRoute,
} from './utils/router'
import LoginPage from './components/LoginPage'
import DashboardPage from './components/DashboardPage'
import ServicesPage from './components/ServicesPage'
import HistoryPage from './components/HistoryPage'
import PlusPlanModal from './components/PlusPlanModal'

const STORAGE_KEY = 'cegahdini_uas_app_v4'

function cloneInitialAccounts() {
  return JSON.parse(JSON.stringify(DEMO_ACCOUNTS))
}

function normalizePhoneIdentifier(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '')
  if (digits.startsWith('62')) return `0${digits.slice(2)}`
  return digits
}

export default function App() {
  const [store, setStore] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed?.accounts?.family?.password && parsed?.accounts?.kader?.password) {
          return parsed
        }
      }
    } catch {
      // Fallback ke data awal bersih
    }
    return {
      loggedInAccountKey: null,
      activeProfileId: null,
      accounts: cloneInitialAccounts(),
    }
  })

  const [pathname, setPathname] = useState(() => normalizePathname(window.location.pathname))
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [vitalPrefill, setVitalPrefill] = useState(null)
  const [toast, setToast] = useState(null)

  const currentAccount = store.loggedInAccountKey ? store.accounts[store.loggedInAccountKey] : null
  const activeProfile = currentAccount
    ? currentAccount.profiles.find((p) => p.id === store.activeProfileId) || currentAccount.profiles[0]
    : null

  const route = resolveRoute(pathname, currentAccount?.role || null)

  // Sinkronisasi localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch {
      // Abaikan error quota storage
    }
  }, [store])

  // Tangkap tombol Back (<-) & Forward (->) browser tanpa refresh halaman
  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Normalisasi URL kanonik & Role Guard (mencegah akses silang role melalui URL)
  useEffect(() => {
    const browserPath = normalizePathname(window.location.pathname)
    if (browserPath !== route.canonicalPath) {
      window.history.replaceState({}, '', route.canonicalPath)
      setPathname(route.canonicalPath)
    }
    document.title = getDocumentTitle(route, currentAccount?.role || null)
  }, [route.canonicalPath, currentAccount?.role])

  // Scroll ke atas saat berpindah rute utama
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route.canonicalPath])

  // Tutup modal Paket ditangani di dalam PlusPlanModal

  const navigateTo = useCallback((targetPath, { replace = false } = {}) => {
    const normalized = normalizePathname(targetPath)
    if (normalizePathname(window.location.pathname) !== normalized) {
      if (replace) {
        window.history.replaceState({}, '', normalized)
      } else {
        window.history.pushState({}, '', normalized)
      }
    }
    setPathname(normalized)
  }, [])

  const showToast = (message) => {
    setToast(message)
    window.clearTimeout(window.__cegahdiniToastTimer)
    window.__cegahdiniToastTimer = window.setTimeout(() => setToast(null), 3500)
  }

  const updateCurrentAccount = (updater) => {
    setStore((prev) => {
      const key = prev.loggedInAccountKey
      if (!key || !prev.accounts[key]) return prev
      const updatedAcc = updater(prev.accounts[key])
      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [key]: updatedAcc,
        },
      }
    })
  }

  // --- AUTH HANDLERS (MULTI-ROLE: PENGGUNA KELUARGA & KADER POSBINDU) ---
  const handleAuthSubmit = ({ mode, name, email, password, age, role }) => {
    const normalizedEmail = email.toLowerCase()
    const normalizedPhone = normalizePhoneIdentifier(email)

    if (mode === 'login') {
      const matchedEntry = Object.entries(store.accounts).find(([, acc]) => {
        const emailMatch = acc.email && acc.email.toLowerCase() === normalizedEmail
        const accPhone = normalizePhoneIdentifier(acc.phone)
        const phoneMatch = Boolean(normalizedPhone && accPhone && accPhone === normalizedPhone)
        return (emailMatch || phoneMatch) && acc.password === password
      })

      if (!matchedEntry) {
        return {
          ok: false,
          error: 'Email / nomor WhatsApp atau kata sandi tidak cocok. Periksa kembali akun Anda.',
        }
      }

      const [accountKey, acc] = matchedEntry
      setStore((prev) => ({
        ...prev,
        loggedInAccountKey: accountKey,
        activeProfileId: acc.profiles[0]?.id || null,
      }))
      navigateTo(buildAppPath(acc.role, 'dashboard'))
      showToast(`Selamat datang, ${acc.name} (${acc.roleLabel})!`)
      return { ok: true }
    }

    // Mode Daftar Baru
    const alreadyExists = Object.values(store.accounts).some((acc) => {
      const emailDup = acc.email && acc.email.toLowerCase() === normalizedEmail
      const accPhone = normalizePhoneIdentifier(acc.phone)
      const phoneDup = Boolean(normalizedPhone && accPhone && accPhone === normalizedPhone)
      return emailDup || phoneDup
    })

    if (alreadyExists) {
      return {
        ok: false,
        error: 'Email atau nomor WhatsApp ini sudah terdaftar. Silakan masuk melalui tab Masuk Akun.',
      }
    }

    const isKaderReg = role === 'kader'
    const newAccountKey = `acc-user-${Date.now()}`
    const firstProfileId = `prof-user-${Date.now()}`
    const isPhoneInput = !email.includes('@') && normalizedPhone.length >= 9

    const newAccount = {
      id: newAccountKey,
      role: isKaderReg ? 'kader' : 'family',
      roleLabel: isKaderReg ? 'Kader Posbindu PTM' : 'Akun Keluarga',
      name,
      email: isPhoneInput ? `${normalizedPhone}@cegahdini.id` : email,
      phone: isPhoneInput ? email : '-',
      password,
      location: isKaderReg ? 'Posbindu PTM Desa Kajen, Margoyoso' : 'Kajen, Kec. Margoyoso, Pati',
      plan: isKaderReg ? 'Mitra Sosial Kader (Gratis Selamanya)' : 'Gratis Selamanya',
      isPlus: isKaderReg,
      waAutoReminder: isKaderReg,
      subscription: null,
      points: 50,
      completedChallenges: [],
      profiles: [
        {
          id: firstProfileId,
          name: isKaderReg ? 'Warga Binaan Pertama' : name,
          relation: isKaderReg ? 'Warga RT 01/RW 01 Kajen' : 'Diri Sendiri',
          age: isKaderReg ? 55 : age,
          gender: 'Laki-laki',
          heightCm: 165,
          weightKg: 60,
          hasSmartphone: !isKaderReg,
          managedByLabel: isKaderReg ? 'Tanpa Smartphone · Dikelola Kader' : 'Akun Pribadi',
          riskScore: isKaderReg ? 45 : 26,
          nextReminder: getRelativeIsoDate(14),
          note: isKaderReg
            ? 'Profil awal binaan kader · Mulai dengan Skrining Risiko 2 Menit atau tambah warga baru.'
            : 'Akun baru · Mulai dengan Skrining Risiko 2 Menit untuk pemetaan risiko awal.',
          vitals: [],
        },
      ],
      bookings: [],
      screenings: [],
      pointLogs: [
        {
          id: `pl-welcome-${Date.now()}`,
          date: getRelativeIsoDate(0),
          title: 'Bonus Pendaftaran Akun CegahDini',
          delta: 50,
        },
      ],
    }

    setStore((prev) => ({
      ...prev,
      loggedInAccountKey: newAccountKey,
      activeProfileId: firstProfileId,
      accounts: {
        ...prev.accounts,
        [newAccountKey]: newAccount,
      },
    }))
    navigateTo(buildAppPath(newAccount.role, 'dashboard'))
    showToast(`Akun ${name} berhasil dibuat! +50 Poin Sehat sambutan.`)
    return { ok: true }
  }

  const handleLogout = () => {
    setMobileMenuOpen(false)
    setPlanModalOpen(false)
    setStore((prev) => ({
      ...prev,
      loggedInAccountKey: null,
      activeProfileId: null,
    }))
    navigateTo('/login')
    showToast('Anda telah keluar dari akun CegahDini.')
  }

  // Reset hanya data akun yang sedang aktif (TIDAK pernah berpindah role)
  const handleResetCurrentAccount = () => {
    const key = store.loggedInAccountKey
    if (!key) return
    const freshSeeds = cloneInitialAccounts()
    if (freshSeeds[key]) {
      setStore((prev) => ({
        ...prev,
        activeProfileId: freshSeeds[key].profiles[0].id,
        accounts: {
          ...prev.accounts,
          [key]: freshSeeds[key],
        },
      }))
      navigateTo(buildAppPath(freshSeeds[key].role, 'dashboard'))
      showToast('Data akun berhasil dikembalikan ke kondisi awal.')
    } else {
      updateCurrentAccount((acc) => ({
        ...acc,
        points: 50,
        completedChallenges: [],
        bookings: [],
        screenings: [],
        profiles: acc.profiles.slice(0, 1).map((p) => ({ ...p, vitals: [] })),
      }))
      showToast('Data aktivitas akun berhasil direset.')
    }
  }

  const handleActivatePlus = ({ billingCycle, planName, price, durationDays, paymentMethod }) => {
    if (!currentAccount || currentAccount.role === 'kader') return null
    const today = getRelativeIsoDate(0)
    const validUntil = getRelativeIsoDate(durationDays)
    const invoiceCode = `INV-PLUS-${Math.floor(1000 + Math.random() * 9000)}`
    const subscription = {
      code: invoiceCode,
      billingCycle,
      planName,
      price,
      paymentMethod,
      startDate: today,
      validUntil,
    }
    const invoiceBookingEntry = {
      id: `sub-${Date.now()}`,
      code: invoiceCode,
      isSubscription: true,
      profileId: currentAccount.profiles[0]?.id || activeProfile.id,
      profileName: `${currentAccount.name} (Seluruh Keluarga)`,
      partnerId: 'cegahdini-plus',
      partnerName: 'Langganan CegahDini Plus',
      packageName: `${planName} · Aktif s.d. ${validUntil}`,
      date: today,
      time: 'Aktif Otomatis',
      basePrice: price,
      pointsUsed: 0,
      discount: 0,
      totalPrice: price,
      paymentMethod,
      status: 'Selesai',
    }
    updateCurrentAccount((acc) => ({
      ...acc,
      isPlus: true,
      waAutoReminder: true,
      plan: planName,
      subscription,
      points: acc.points + 30,
      bookings: [invoiceBookingEntry, ...acc.bookings],
      pointLogs: [
        {
          id: `pl-plus-${Date.now()}`,
          date: today,
          title: `Bonus Aktivasi ${planName} (#${invoiceCode})`,
          delta: 30,
        },
        ...acc.pointLogs,
      ],
    }))
    showToast(`${planName} aktif! +30 Poin Sehat, kuota 5 keluarga, PDF & WA otomatis terbuka.`)
    return subscription
  }

  const handleCancelPlus = () => {
    if (!currentAccount || currentAccount.role === 'kader') return
    updateCurrentAccount((acc) => ({
      ...acc,
      isPlus: false,
      waAutoReminder: false,
      plan: 'Gratis Selamanya',
      subscription: null,
    }))
    showToast('Simulasi CegahDini Plus dinonaktifkan. Kembali ke paket Gratis Selamanya.')
  }

  const handleToggleWaReminder = () => {
    if (!currentAccount) return
    if (!currentAccount.isPlus && currentAccount.role !== 'kader') {
      setPlanModalOpen(true)
      return
    }
    const nextState = !currentAccount.waAutoReminder
    updateCurrentAccount((acc) => ({
      ...acc,
      waAutoReminder: nextState,
    }))
    showToast(
      nextState
        ? 'Pengingat WhatsApp Otomatis (H-3 & H-1) diaktifkan!'
        : 'Pengingat WhatsApp Otomatis dijeda sementara.',
    )
  }

  // --- NAVIGATION HANDLERS BERBASIS URL ---
  const handleNavigateTab = (tabId) => {
    if (!currentAccount) return
    if (tabId === 'layanan') {
      navigateTo(buildAppPath(currentAccount.role, 'layanan', 'skrining'))
    } else if (tabId === 'riwayat') {
      navigateTo(buildAppPath(currentAccount.role, 'riwayat', 'transaksi'))
    } else {
      navigateTo(buildAppPath(currentAccount.role, 'dashboard'))
    }
  }

  const handleNavigateService = (subTabId) => {
    if (!currentAccount) return
    navigateTo(buildAppPath(currentAccount.role, 'layanan', subTabId))
  }

  const handleChangeHistoryTab = (historyTabId) => {
    if (!currentAccount) return
    navigateTo(buildAppPath(currentAccount.role, 'riwayat', historyTabId))
  }

  const handleLogVitalFromBooking = (booking) => {
    if (!currentAccount) return
    setStore((prev) => ({
      ...prev,
      activeProfileId: booking.profileId || prev.activeProfileId,
    }))
    setVitalPrefill({
      location: booking.partnerName,
      date: booking.date || getRelativeIsoDate(0),
      nonce: Date.now(),
    })
    navigateTo(buildAppPath(currentAccount.role, 'layanan', 'tracker'))
    showToast(`Siap mencatat hasil cek ${booking.profileName} dari ${booking.partnerName}.`)
  }

  // --- FEATURE HANDLERS ---
  const handleSelectProfile = (profileId) => {
    setStore((prev) => ({ ...prev, activeProfileId: profileId }))
  }

  const handleSaveScreening = ({ profileId, profileName, score, level, bmi, topAdvice, weightKg, heightCm }) => {
    const today = getRelativeIsoDate(0)
    updateCurrentAccount((acc) => ({
      ...acc,
      points: acc.points + 25,
      profiles: acc.profiles.map((p) =>
        p.id === profileId ? { ...p, riskScore: score, weightKg, heightCm } : p,
      ),
      screenings: [
        {
          id: `scr-${Date.now()}`,
          date: today,
          profileId,
          profileName,
          score,
          level,
          bmi,
          topAdvice,
        },
        ...acc.screenings,
      ],
      pointLogs: [
        {
          id: `pl-${Date.now()}`,
          date: today,
          title: `Skrining Risiko Dini — ${profileName}`,
          delta: 25,
        },
        ...acc.pointLogs,
      ],
    }))
    showToast(`Skrining ${profileName} tersimpan (Skor ${score}/100)! +25 Poin Sehat.`)
  }

  const handleSaveVital = (profileId, vitalEntry) => {
    const today = getRelativeIsoDate(0)
    const target = currentAccount.profiles.find((p) => p.id === profileId)
    updateCurrentAccount((acc) => ({
      ...acc,
      points: acc.points + 15,
      profiles: acc.profiles.map((p) =>
        p.id === profileId
          ? {
              ...p,
              weightKg: vitalEntry.weight || p.weightKg,
              vitals: [...(p.vitals || []), { id: `v-${Date.now()}`, ...vitalEntry }],
            }
          : p,
      ),
      pointLogs: [
        {
          id: `pl-${Date.now()}`,
          date: today,
          title: `Catat Vital (${vitalEntry.systolic}/${vitalEntry.diastolic}) — ${target?.name || ''}`,
          delta: 15,
        },
        ...acc.pointLogs,
      ],
    }))
    showToast(`Data vital ${target?.name || ''} masuk ke grafik! +15 Poin Sehat.`)
  }

  const handleCreateBooking = (payload) => {
    const today = getRelativeIsoDate(0)
    const newBooking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      status: 'Terjadwal',
      ...payload,
    }
    updateCurrentAccount((acc) => {
      const nextLogs = [...acc.pointLogs]
      if (payload.pointsUsed > 0) {
        nextLogs.unshift({
          id: `pl-${Date.now()}`,
          date: today,
          title: `Tukar Poin Diskon Booking #${newBooking.code}`,
          delta: -payload.pointsUsed,
        })
      }
      return {
        ...acc,
        points: Math.max(0, acc.points - (payload.pointsUsed || 0)),
        bookings: [newBooking, ...acc.bookings],
        pointLogs: nextLogs,
      }
    })
    showToast(`Booking #${newBooking.code} di ${payload.partnerName} terkonfirmasi!`)
    return newBooking
  }

  const handleCompleteBooking = (bookingId) => {
    const today = getRelativeIsoDate(0)
    const target = currentAccount.bookings.find((b) => b.id === bookingId)
    if (!target || target.status !== 'Terjadwal') return
    updateCurrentAccount((acc) => ({
      ...acc,
      points: acc.points + 20,
      bookings: acc.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'Selesai' } : b)),
      pointLogs: [
        {
          id: `pl-${Date.now()}`,
          date: today,
          title: `Selesai Cek Preventif #${target.code} (${target.partnerName})`,
          delta: 20,
        },
        ...acc.pointLogs,
      ],
    }))
    showToast(`Booking #${target.code} selesai! +20 Poin Sehat. Anda bisa langsung catat hasil ceknya.`)
  }

  const handleCancelBooking = (bookingId) => {
    const today = getRelativeIsoDate(0)
    const target = currentAccount.bookings.find((b) => b.id === bookingId)
    if (!target || target.status !== 'Terjadwal') return
    updateCurrentAccount((acc) => {
      const nextLogs = [...acc.pointLogs]
      if (target.pointsUsed > 0) {
        nextLogs.unshift({
          id: `pl-${Date.now()}`,
          date: today,
          title: `Pengembalian Poin Pembatalan #${target.code}`,
          delta: target.pointsUsed,
        })
      }
      return {
        ...acc,
        points: acc.points + (target.pointsUsed || 0),
        bookings: acc.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'Dibatalkan' } : b)),
        pointLogs: nextLogs,
      }
    })
    showToast(`Booking #${target.code} dibatalkan.${target.pointsUsed > 0 ? ' Poin dikembalikan.' : ''}`)
  }

  const handleToggleChallenge = (challenge) => {
    const today = getRelativeIsoDate(0)
    const alreadyDone = currentAccount.completedChallenges.includes(challenge.id)
    updateCurrentAccount((acc) => ({
      ...acc,
      points: Math.max(0, acc.points + (alreadyDone ? -challenge.points : challenge.points)),
      completedChallenges: alreadyDone
        ? acc.completedChallenges.filter((id) => id !== challenge.id)
        : [...acc.completedChallenges, challenge.id],
      pointLogs: [
        {
          id: `pl-${Date.now()}`,
          date: today,
          title: alreadyDone ? `Batal Misi: ${challenge.title}` : `Misi Harian: ${challenge.title}`,
          delta: alreadyDone ? -challenge.points : challenge.points,
        },
        ...acc.pointLogs,
      ],
    }))
    showToast(
      alreadyDone
        ? `Misi dibatalkan (-${challenge.points} Poin).`
        : `Hebat! Misi selesai (+${challenge.points} Poin Sehat).`,
    )
  }

  const handleAddProfile = (data) => {
    const newId = `prof-${Date.now()}`
    const newProfile = {
      id: newId,
      ...data,
      managedByLabel: data.hasSmartphone
        ? 'Memiliki Smartphone'
        : currentAccount.role === 'kader'
          ? 'Tanpa Smartphone · Dikelola Kader'
          : 'Tanpa Smartphone · Dikelola Anak',
      riskScore: data.age >= 50 ? 48 : 25,
      nextReminder: getRelativeIsoDate(14),
      vitals: [],
    }
    updateCurrentAccount((acc) => ({
      ...acc,
      profiles: [...acc.profiles, newProfile],
    }))
    setStore((prev) => ({ ...prev, activeProfileId: newId }))
    showToast(`Profil ${data.name} berhasil ditambahkan ke daftar pantauan!`)
  }

  // --- HALAMAN WAJIB 1: LOGIN & DAFTAR (/login & /daftar) ---
  if (!currentAccount || !activeProfile || route.isAuthPage) {
    return (
      <>
        <LoginPage
          authMode={route.authMode}
          onChangeAuthMode={(mode) => navigateTo(mode === 'register' ? '/daftar' : '/login')}
          onAuthSubmit={handleAuthSubmit}
        />
        {toast && (
          <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm rounded-2xl bg-slate-900 text-white px-4 py-3 text-xs font-semibold shadow-2xl flex items-center gap-2.5 animate-fade-in">
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </>
    )
  }

  const isKader = currentAccount.role === 'kader'

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard },
    { id: 'layanan', label: 'Layanan (5 Fitur)', shortLabel: 'Layanan', icon: Stethoscope },
    { id: 'riwayat', label: 'Riwayat Transaksi', shortLabel: 'Riwayat', icon: ReceiptText },
  ]

  const getHeaderTitle = () => {
    if (route.activeTab === 'layanan') {
      const titles = {
        skrining: 'Layanan · Skrining Risiko 2 Menit',
        tracker: 'Layanan · Catat Vital Berkala',
        booking: 'Layanan · Booking Cek Mitra Lokal',
        tantangan: 'Layanan · Tantangan Sehat & G4G1L5',
        keluarga: isKader ? 'Layanan · Daftar Warga Binaan' : 'Layanan · Mode Pantau Keluarga',
      }
      return titles[route.serviceSubTab] || 'Halaman Layanan Preventif'
    }
    if (route.activeTab === 'riwayat') {
      const titles = {
        transaksi: 'Riwayat · Booking Cek Preventif',
        skrining: 'Riwayat · Arsip Skrining Risiko',
        poin: 'Riwayat · Mutasi Poin Sehat',
      }
      return titles[route.historyTab] || 'Riwayat Transaksi & Aktivitas'
    }
    return isKader ? 'Dashboard Kader Posbindu PTM' : 'Dashboard Pemantauan Preventif'
  }

  const renderPageContent = () => {
    if (route.activeTab === 'layanan') {
      return (
        <ServicesPage
          account={currentAccount}
          activeProfile={activeProfile}
          activeSubTab={route.serviceSubTab}
          onChangeSubTab={handleNavigateService}
          vitalPrefill={vitalPrefill}
          onClearVitalPrefill={() => setVitalPrefill(null)}
          onSelectProfile={handleSelectProfile}
          onSaveScreening={handleSaveScreening}
          onSaveVital={handleSaveVital}
          onCreateBooking={handleCreateBooking}
          onToggleChallenge={handleToggleChallenge}
          onAddProfile={handleAddProfile}
          onNavigateTab={handleNavigateTab}
          onOpenPlanModal={() => setPlanModalOpen(true)}
        />
      )
    }
    if (route.activeTab === 'riwayat') {
      return (
        <HistoryPage
          account={currentAccount}
          activeHistoryTab={route.historyTab}
          onChangeHistoryTab={handleChangeHistoryTab}
          onCompleteBooking={handleCompleteBooking}
          onCancelBooking={handleCancelBooking}
          onNavigateService={handleNavigateService}
          onLogVitalFromBooking={handleLogVitalFromBooking}
        />
      )
    }
    return (
      <DashboardPage
        account={currentAccount}
        activeProfile={activeProfile}
        onSelectProfile={handleSelectProfile}
        onNavigateService={handleNavigateService}
        onNavigateTab={handleNavigateTab}
        onOpenPlanModal={() => setPlanModalOpen(true)}
        onToggleWaReminder={handleToggleWaReminder}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F9F7] flex flex-col lg:flex-row">
      {/* Desktop Sidebar (Hanya menampilkan menu milik role yang sedang login) */}
      <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90 p-5 justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white flex items-center justify-center shadow-sm">
              <HeartPulse className="h-5.5 w-5.5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">CegahDini</h1>
              <p className="text-[11px] font-semibold text-teal-700 mt-0.5">Mencegah Sebelum Mengobati</p>
            </div>
          </div>

          {/* Account Info Card */}
          <div className="mt-5 rounded-2xl bg-teal-50/70 border border-teal-100 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold text-white ${
                  isKader ? 'bg-emerald-600' : 'bg-teal-600'
                }`}
              >
                {currentAccount.roleLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 tabular-nums">
                <Award className="h-3.5 w-3.5 text-amber-500" />
                {currentAccount.points} Poin
              </span>
            </div>
            <p className="mt-2 text-sm font-extrabold text-slate-900 truncate">{currentAccount.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{currentAccount.location}</p>
          </div>

          {/* Navigation */}
          <nav className="mt-5 space-y-1.5" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = route.activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Plan / Social Mission Card (Tanpa fitur pindah role) */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            {isKader ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
                <p className="text-[11px] font-extrabold text-emerald-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  Mitra Sosial Posbindu
                </p>
                <p className="text-[11px] text-emerald-800/85 mt-1 leading-relaxed">
                  Akses pencatatan warga binaan &amp; skrining desa <strong>gratis selamanya</strong>.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPlanModalOpen(true)}
                className="w-full text-left rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-teal-50/60 hover:border-amber-300 p-3.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
                    <Crown className="h-3.5 w-3.5 text-amber-600" />
                    {currentAccount.isPlus ? 'CegahDini Plus Aktif' : 'Paket Gratis Selamanya'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                  {currentAccount.isPlus
                    ? 'Pantau hingga 5 anggota keluarga & ekspor laporan PDF.'
                    : 'Lihat keunggulan CegahDini Plus (Rp19rb/bln) untuk keluarga.'}
                </p>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Utility Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleResetCurrentAccount}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 py-2.5 text-xs font-bold text-slate-600 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Data
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 py-2.5 text-xs font-bold text-rose-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="no-print lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-slate-900 leading-none truncate">CegahDini</p>
            <p className="text-[11px] font-semibold text-teal-700 truncate mt-0.5">
              {currentAccount.name} · {currentAccount.roleLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-extrabold text-amber-800 tabular-nums">
            {currentAccount.points} Poin
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Menu Akun"
            title="Informasi Akun"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 lg:pl-72 flex flex-col min-h-screen pb-24 lg:pb-8">
        {/* Desktop Top Utility Bar */}
        <div className="no-print hidden lg:flex items-center justify-between px-8 py-4 bg-white/85 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">{getHeaderTitle()}</h2>
            <p className="text-xs text-slate-500">
              Profil aktif: <strong className="text-teal-700">{activeProfile.name}</strong> ({activeProfile.relation})
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
              <Sparkles className="h-3.5 w-3.5" />
              {currentAccount.roleLabel}
            </span>
          </div>
        </div>

        <main className="flex-1 min-w-0 max-w-6xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6">
          {renderPageContent()}

          {/* Footer Medical Disclaimer */}
          <footer className="no-print mt-8 pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
            <p className="flex items-start sm:items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>CegahDini</strong> — Platform skrining preventif &amp; booking cek lokal. Bukan alat diagnosis
                medis pengganti dokter.
              </span>
            </p>
            <span className="font-semibold text-slate-400">CegahDini · Kesehatan Preventif Berbasis Komunitas</span>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Navigasi Bawah"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-3 gap-1 shadow-lg"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = route.activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigateTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                active ? 'text-teal-700 bg-teal-50' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.shortLabel}
            </button>
          )
        })}
      </nav>

      {/* Mobile Account Sheet (Hanya info akun aktif, TANPA tombol pindah role) */}
      {mobileMenuOpen &&
        createPortal(
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="no-print fixed inset-0 z-[95] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl space-y-4 animate-fade-in"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                    <HeartPulse className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{currentAccount.name}</p>
                    <p className="text-[11px] font-semibold text-teal-700">{currentAccount.roleLabel}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup Menu"
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs space-y-1.5">
                <p className="text-slate-600">
                  Email: <strong className="text-slate-900">{currentAccount.email}</strong>
                </p>
                <p className="text-slate-600">
                  Lokasi: <strong className="text-slate-900">{currentAccount.location}</strong>
                </p>
                <p className="text-slate-600">
                  Paket: <strong className="text-teal-800">{currentAccount.plan}</strong>
                </p>
              </div>

              {!isKader && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setPlanModalOpen(true)
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 py-2.5 text-xs font-bold text-amber-900 cursor-pointer"
                >
                  <Crown className="h-4 w-4 text-amber-600" />
                  {currentAccount.isPlus ? 'Kelola CegahDini Plus' : 'Lihat Paket CegahDini Plus'}
                </button>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    handleResetCurrentAccount()
                    setMobileMenuOpen(false)
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Data
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Modal Simulasi Pembelian & Pengelolaan CegahDini Plus (Akun Keluarga) */}
      {!isKader && (
        <PlusPlanModal
          open={planModalOpen}
          account={currentAccount}
          onClose={() => setPlanModalOpen(false)}
          onActivatePlus={handleActivatePlus}
          onCancelPlus={handleCancelPlus}
          onNavigateTab={handleNavigateTab}
          onNavigateService={handleNavigateService}
        />
      )}

      {/* Global Toast */}
      {toast && (
        <div className="no-print fixed bottom-20 lg:bottom-6 left-3 right-3 sm:left-auto sm:right-6 z-50 sm:max-w-sm rounded-2xl bg-slate-900 text-white px-4 py-3 text-xs font-semibold shadow-2xl flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
