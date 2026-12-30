// URL Router & Role Guard berbasis HTML5 History API (tanpa reload halaman)

export const SERVICE_SLUG_TO_ID = {
  skrining: 'skrining',
  'catat-vital': 'tracker',
  booking: 'booking',
  tantangan: 'tantangan',
  keluarga: 'keluarga',
  warga: 'keluarga',
}

export const HISTORY_SLUG_TO_ID = {
  booking: 'transaksi',
  skrining: 'skrining',
  poin: 'poin',
}

export function getServiceSlug(subTabId, role) {
  switch (subTabId) {
    case 'skrining':
      return 'skrining'
    case 'tracker':
      return 'catat-vital'
    case 'booking':
      return 'booking'
    case 'tantangan':
      return 'tantangan'
    case 'keluarga':
      return role === 'kader' ? 'warga' : 'keluarga'
    default:
      return 'skrining'
  }
}

export function getHistorySlug(historyTabId) {
  switch (historyTabId) {
    case 'transaksi':
      return 'booking'
    case 'skrining':
      return 'skrining'
    case 'poin':
      return 'poin'
    default:
      return 'booking'
  }
}

export function getRoleBasePath(role) {
  return role === 'kader' ? '/kader' : ''
}

export function buildAppPath(role, tab = 'dashboard', subTab = null) {
  const base = getRoleBasePath(role)
  if (tab === 'layanan') {
    const slug = getServiceSlug(subTab || 'skrining', role)
    return `${base}/layanan/${slug}`
  }
  if (tab === 'riwayat') {
    const slug = getHistorySlug(subTab || 'transaksi')
    return `${base}/riwayat/${slug}`
  }
  return `${base}/dashboard`
}

export function normalizePathname(pathname) {
  if (!pathname) return '/'
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed || '/'
}

/**
 * Mem-parsing pathname saat ini dengan penjagaan akses role (Role Guard).
 * - Jika belum login: hanya mengizinkan `/login` dan `/daftar`.
 * - Jika login sebagai `family`: memblokir `/kader/*` dan mengarahkan ke rute keluarga.
 * - Jika login sebagai `kader`: memblokir rute non-`/kader/*` dan mengarahkan ke `/kader/*`.
 */
export function resolveRoute(pathname, loggedInRole) {
  const path = normalizePathname(pathname)

  // --- BELUM LOGIN ---
  if (!loggedInRole) {
    if (path === '/daftar') {
      return {
        isAuthPage: true,
        authMode: 'register',
        activeTab: 'dashboard',
        serviceSubTab: 'skrining',
        historyTab: 'transaksi',
        canonicalPath: '/daftar',
      }
    }
    return {
      isAuthPage: true,
      authMode: 'login',
      activeTab: 'dashboard',
      serviceSubTab: 'skrining',
      historyTab: 'transaksi',
      canonicalPath: '/login',
    }
  }

  // --- SUDAH LOGIN (ROLE ISOLATION GUARD) ---
  const isKader = loggedInRole === 'kader'
  const isKaderPath = path === '/kader' || path.startsWith('/kader/')

  // Tolak akses silang role di level URL
  if (isKader && !isKaderPath) {
    return {
      isAuthPage: false,
      authMode: 'login',
      activeTab: 'dashboard',
      serviceSubTab: 'skrining',
      historyTab: 'transaksi',
      canonicalPath: '/kader/dashboard',
    }
  }

  if (!isKader && isKaderPath) {
    return {
      isAuthPage: false,
      authMode: 'login',
      activeTab: 'dashboard',
      serviceSubTab: 'skrining',
      historyTab: 'transaksi',
      canonicalPath: '/dashboard',
    }
  }

  const relativePath = isKader ? normalizePathname(path.slice('/kader'.length)) : path
  const segments = relativePath.split('/').filter(Boolean)
  const first = segments[0] || ''
  const second = segments[1] || ''

  if (first === 'layanan') {
    // Pastikan pengguna keluarga memakai /keluarga dan kader memakai /warga
    const mappedSub = SERVICE_SLUG_TO_ID[second] || 'skrining'
    const canonicalPath = buildAppPath(loggedInRole, 'layanan', mappedSub)
    return {
      isAuthPage: false,
      authMode: 'login',
      activeTab: 'layanan',
      serviceSubTab: mappedSub,
      historyTab: 'transaksi',
      canonicalPath,
    }
  }

  if (first === 'riwayat') {
    const mappedHist = HISTORY_SLUG_TO_ID[second] || 'transaksi'
    const canonicalPath = buildAppPath(loggedInRole, 'riwayat', mappedHist)
    return {
      isAuthPage: false,
      authMode: 'login',
      activeTab: 'riwayat',
      serviceSubTab: 'skrining',
      historyTab: mappedHist,
      canonicalPath,
    }
  }

  // Default ke dashboard sesuai role
  return {
    isAuthPage: false,
    authMode: 'login',
    activeTab: 'dashboard',
    serviceSubTab: 'skrining',
    historyTab: 'transaksi',
    canonicalPath: buildAppPath(loggedInRole, 'dashboard'),
  }
}

export function getDocumentTitle(route, role) {
  if (route.isAuthPage) {
    return route.authMode === 'register' ? 'Daftar Akun — CegahDini' : 'Masuk Akun — CegahDini'
  }
  const rolePrefix = role === 'kader' ? 'Kader Posbindu · ' : ''
  if (route.activeTab === 'layanan') {
    const labels = {
      skrining: 'Skrining Risiko 2 Menit',
      tracker: 'Catat Vital Harian',
      booking: 'Booking Cek Lokal',
      tantangan: 'Tantangan Sehat & G4G1L5',
      keluarga: role === 'kader' ? 'Daftar Warga Binaan' : 'Mode Pantau Keluarga',
    }
    return `${rolePrefix}${labels[route.serviceSubTab] || 'Layanan'} — CegahDini`
  }
  if (route.activeTab === 'riwayat') {
    const labels = {
      transaksi: 'Riwayat Booking Cek',
      skrining: 'Riwayat Skrining Risiko',
      poin: 'Mutasi Poin Sehat',
    }
    return `${rolePrefix}${labels[route.historyTab] || 'Riwayat'} — CegahDini`
  }
  return `${rolePrefix}Dashboard Preventif — CegahDini`
}
