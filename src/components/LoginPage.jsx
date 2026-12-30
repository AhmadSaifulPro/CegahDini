import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  Info,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'

export default function LoginPage({ authMode = 'login', onChangeAuthMode, onAuthSubmit }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [age, setAge] = useState('23')
  const [role, setRole] = useState('family')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
  }, [authMode])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Mohon lengkapi email / nomor WhatsApp dan kata sandi.')
      return
    }

    if (authMode === 'register') {
      if (!name.trim()) {
        setError('Mohon isi nama lengkap Anda untuk mendaftar.')
        return
      }
      if (password.trim().length < 6) {
        setError('Kata sandi minimal 6 karakter.')
        return
      }
    }

    const result = onAuthSubmit({
      mode: authMode,
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
      age: Number(age) || 23,
      role,
    })

    if (result && !result.ok) {
      setError(result.error || 'Gagal masuk. Periksa kembali data akun Anda.')
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-teal-950 via-teal-900 to-emerald-900 flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center animate-fade-in">
        {/* Compact Mobile Brand Header */}
        <div className="lg:hidden flex items-center gap-3 px-1 pt-0.5 text-white">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-300 text-teal-950 flex items-center justify-center shadow-md shrink-0">
            <HeartPulse className="h-5.5 w-5.5 stroke-[2.4]" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight leading-none">CegahDini</h1>
            <p className="text-[11px] text-teal-100/90 font-medium mt-0.5">
              Kenali Risiko Hari Ini, Cegah Penyakit Esok Hari
            </p>
          </div>
        </div>

        {/* Left Hero Brand Section (order-2 on mobile so form is immediately accessible) */}
        <div className="order-2 lg:order-1 lg:col-span-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5 text-white flex flex-col gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              Platform Kesehatan Preventif · Mencegah Sebelum Mengobati
            </div>

            <div className="hidden lg:flex mt-3 items-center gap-2.5">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-300 text-teal-950 flex items-center justify-center shadow-lg shrink-0">
                <HeartPulse className="h-5.5 w-5.5 stroke-[2.4]" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight leading-tight">CegahDini</h1>
                <p className="text-[11px] text-teal-100/90 font-medium">
                  Kenali Risiko Hari Ini, Cegah Penyakit Esok Hari
                </p>
              </div>
            </div>

            <p className="mt-2.5 text-xs text-teal-50/90 leading-relaxed">
              Platform web ringan untuk deteksi dini risiko hipertensi &amp; diabetes, grafik pemantauan vital berkala,
              serta pemesanan cek kesehatan terjangkau di apotek lokal mitra sekitar Kajen &amp; Pati.
            </p>

            <div className="mt-3 space-y-2">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Skrining Risiko PTM 2 Menit (Gratis)',
                  desc: 'Hitung skor risiko & IMT otomatis beserta panduan pola makan G4G1L5 Kemenkes RI.',
                },
                {
                  icon: MapPin,
                  title: 'Booking Cek Lokal Mulai Rp15.000',
                  desc: 'Terhubung dengan Apotek Sahabat Sehat Kajen, klinik pratama, & Posbindu Desa.',
                },
                {
                  icon: Users,
                  title: 'Mode Pantau Keluarga & Kader Posbindu',
                  desc: 'Satu HP anak atau kader dapat mencatat & memantau orang tua/lansia tanpa smartphone.',
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-2.5 rounded-2xl bg-white/8 border border-white/10 p-2.5"
                  >
                    <div className="mt-0.5 rounded-xl bg-emerald-400/20 p-1.5 text-emerald-200 shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white leading-snug">{item.title}</p>
                      <p className="text-[11px] text-teal-100/80 mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-white/15 flex items-start gap-2 text-[11px] text-teal-100/80 leading-snug">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-300" />
            <p>
              <strong>Disclaimer Medis:</strong> CegahDini merupakan alat skrining risiko preventif, pencatatan vital,
              dan fasilitasi cek di faskes mitra—bukan alat diagnosis medis pengganti dokter.
            </p>
          </div>
        </div>

        {/* Right Auth Card (order-1 on mobile) */}
        <div className="order-1 lg:order-2 lg:col-span-6 rounded-3xl bg-white p-5 sm:p-6 shadow-2xl flex flex-col gap-4">
          <div>
            {/* Auth Mode Tabs synced with /login & /daftar */}
            <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => onChangeAuthMode('login')}
                className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  authMode === 'login' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => onChangeAuthMode('register')}
                className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  authMode === 'register' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Daftar Baru
              </button>
            </div>

            <div className="mt-3.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {authMode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun CegahDini Gratis'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {authMode === 'login'
                  ? 'Masuk menggunakan email atau nomor WhatsApp terdaftar untuk memantau kesehatan preventif.'
                  : 'Daftarkan akun Anda untuk mulai skrining risiko, catat vital, dan pantau keluarga/warga.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-3.5 space-y-2.5" noValidate>
              {authMode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label htmlFor="auth-name" className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Lengkap
                      </label>
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Rina Kartika"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-age" className="block text-xs font-bold text-slate-700 mb-1">
                        Usia (thn)
                      </label>
                      <input
                        id="auth-age"
                        name="age"
                        type="number"
                        min="15"
                        max="95"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">Daftar Sebagai</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole('family')}
                        className={`rounded-xl border-2 px-2.5 py-2 text-left transition cursor-pointer ${
                          role === 'family'
                            ? 'border-teal-600 bg-teal-50/70 text-teal-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-xs font-extrabold">Pengguna Keluarga</p>
                        <p className="text-[10px] opacity-80 mt-0.5">Pantau diri &amp; orang tua</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('kader')}
                        className={`rounded-xl border-2 px-2.5 py-2 text-left transition cursor-pointer ${
                          role === 'kader'
                            ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-xs font-extrabold">Kader Posbindu</p>
                        <p className="text-[10px] opacity-80 mt-0.5">Kelola warga lansia desa</p>
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-bold text-slate-700 mb-1">
                  Email atau Nomor WhatsApp
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    name="email"
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@cegahdini.id atau 08xxxxxxxxxx"
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-bold text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authMode === 'login' ? 'Masukkan kata sandi Anda' : 'Minimal 6 karakter'}
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-10 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] py-2.5 text-sm font-bold text-white shadow-sm transition cursor-pointer"
              >
                {authMode === 'login' ? 'Masuk ke Dashboard' : 'Daftar & Mulai Skrining (+50 Poin)'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Clean Bottom Switch & Privacy Note */}
          <div className="pt-3.5 border-t border-slate-100 space-y-1.5">
            <p className="text-center text-xs text-slate-600">
              {authMode === 'login' ? (
                <>
                  Belum memiliki akun CegahDini?{' '}
                  <button
                    type="button"
                    onClick={() => onChangeAuthMode('register')}
                    className="font-extrabold text-teal-700 hover:underline cursor-pointer"
                  >
                    Daftar Gratis
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun terdaftar?{' '}
                  <button
                    type="button"
                    onClick={() => onChangeAuthMode('login')}
                    className="font-extrabold text-teal-700 hover:underline cursor-pointer"
                  >
                    Masuk di Sini
                  </button>
                </>
              )}
            </p>
            <p className="text-center text-[11px] text-slate-400">
              Akses dashboard otomatis menyesuaikan peran akun (Pengguna Keluarga atau Kader Posbindu).
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
