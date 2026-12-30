export function formatRupiah(amount) {
  if (amount === 0) return 'Gratis (Rp0)'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\s/g, '')
}

export function getRelativeIsoDate(daysOffset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + daysOffset)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDateIndo(dateStr) {
  if (!dateStr) return '-'
  const parts = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const date = parts
    ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
    : new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function calculateBMI(weightKg, heightCm) {
  const w = Number(weightKg)
  const h = Number(heightCm) / 100
  if (!w || !h || h <= 0) {
    return { value: 0, category: '-', tone: 'slate' }
  }
  const value = Number((w / (h * h)).toFixed(1))
  if (value < 18.5) return { value, category: 'Berat Kurang', tone: 'amber' }
  if (value < 23) return { value, category: 'Ideal / Normal', tone: 'emerald' }
  if (value < 25) return { value, category: 'Berat Berlebih', tone: 'amber' }
  return { value, category: 'Obesitas (Perlu Atur Pola)', tone: 'rose' }
}

export function classifyBloodPressure(systolic, diastolic) {
  const sys = Number(systolic)
  const dia = Number(diastolic)
  if (!sys || !dia) return { label: '-', tone: 'slate', advice: '' }
  if (sys >= 140 || dia >= 90) {
    return {
      label: 'Tinggi (Waspada Hipertensi)',
      tone: 'rose',
      advice: 'Batasi garam ≤ 1 sdt/hari, hindari makanan asin/instan, dan jadwalkan cek ulang di apotek/klinik.',
    }
  }
  if (sys >= 120 || dia >= 80) {
    return {
      label: 'Pra-Hipertensi (Waspada)',
      tone: 'amber',
      advice: 'Mulai kurangi makanan gurih/gorengan, perbanyak jalan kaki 30 menit, dan pantau rutin tiap 2–4 minggu.',
    }
  }
  return {
    label: 'Normal',
    tone: 'emerald',
    advice: 'Tekanan darah tergolong baik. Pertahankan pola makan seimbang dan aktivitas fisik rutin.',
  }
}

export function classifyBloodGlucose(glucose, mode = 'sewaktu') {
  const val = Number(glucose)
  if (!val) return { label: '-', tone: 'slate', advice: '' }
  if (mode === 'puasa') {
    if (val >= 126) {
      return {
        label: 'Tinggi (Perlu Cek Medis)',
        tone: 'rose',
        advice: 'Kurangi minuman manis & karbohidrat berlebih, segera lakukan pemeriksaan konfirmasi ke klinik/puskesmas.',
      }
    }
    if (val >= 100) {
      return {
        label: 'Pra-Diabetes (Waspada)',
        tone: 'amber',
        advice: 'Batasi gula tambahan ≤ 4 sdm/hari sesuai anjuran G4G1L5 Kemenkes dan perbanyak sayur berserat.',
      }
    }
    return {
      label: 'Normal',
      tone: 'emerald',
      advice: 'Kadar gula darah puasa dalam batas normal. Pertahankan pola makan sehat.',
    }
  }
  // Gula darah sewaktu (GDS)
  if (val >= 200) {
    return {
      label: 'Tinggi (Segera Cek Medis)',
      tone: 'rose',
      advice: 'Hasil gula darah sewaktu tinggi. Disarankan segera melakukan cek ulang di fasilitas kesehatan mitra.',
    }
  }
  if (val >= 140) {
    return {
      label: 'Waspada / Batas Atas',
      tone: 'amber',
      advice: 'Kurangi minuman manis kemasan, camilan tepung, dan perbanyak aktivitas fisik ringan.',
    }
  }
  return {
    label: 'Normal',
    tone: 'emerald',
    advice: 'Gula darah sewaktu berada pada rentang normal.',
  }
}

export function getRiskMeta(score) {
  const s = Number(score) || 0
  if (s >= 65) {
    return {
      level: 'Risiko Tinggi',
      shortLabel: 'Tinggi',
      tone: 'rose',
      bgClass: 'bg-rose-50 border-rose-200 text-rose-800',
      badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
      barColor: '#E11D48',
      summary: 'Ditemukan beberapa faktor risiko PTM yang perlu segera ditindaklanjuti dengan cek fisik di apotek/klinik.',
    }
  }
  if (s >= 35) {
    return {
      level: 'Risiko Waspada',
      shortLabel: 'Waspada',
      tone: 'amber',
      bgClass: 'bg-amber-50 border-amber-200 text-amber-800',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      barColor: '#D97706',
      summary: 'Ada beberapa faktor risiko yang mulai meningkat. Perbaiki pola makan G4G1L5 dan pantau vital secara rutin.',
    }
  }
  return {
    level: 'Risiko Rendah',
    shortLabel: 'Rendah',
    tone: 'emerald',
    bgClass: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    barColor: '#059669',
    summary: 'Kondisi risiko tergolong rendah. Pertahankan kebiasaan sehat dan tetap cek berkala tiap 3–6 bulan.',
  }
}

export function evaluateRiskScreening(form) {
  const age = Number(form.age) || 25
  const bmi = calculateBMI(form.weight, form.height)
  let score = 0
  const recommendations = []

  // 1. Usia
  if (age >= 60) score += 25
  else if (age >= 45) score += 18
  else if (age >= 30) score += 10
  else score += 4

  // 2. IMT / BMI
  if (bmi.value >= 25) {
    score += 18
    recommendations.push('Atur porsi nasi & gorengan agar IMT perlahan turun mendekati rentang ideal (18,5–22,9).')
  } else if (bmi.value >= 23) {
    score += 10
    recommendations.push('Jaga keseimbangan kalori harian agar berat badan tidak naik ke kategori obesitas.')
  }

  // 3. Riwayat keluarga
  if (form.familyHistory === 'ya') {
    score += 16
    recommendations.push('Karena ada riwayat keluarga hipertensi/diabetes, lakukan cek tensi & gula darah minimal 1–2 bulan sekali.')
  } else if (form.familyHistory === 'tidak_tahu') {
    score += 6
  }

  // 4. Pola makan G4G1L5 (gula, garam, gorengan)
  if (form.dietHabit === 'sering') {
    score += 16
    recommendations.push('Terapkan batas G4G1L5 Kemenkes: maks 4 sdm gula, 1 sdt garam, dan 5 sdm minyak per hari.')
  } else if (form.dietHabit === 'kadang') {
    score += 8
    recommendations.push('Kurangi minuman manis kemasan dan ganti camilan gorengan dengan buah lokal (pepaya/pisang).')
  }

  // 5. Aktivitas fisik
  if (form.activity === 'jarang') {
    score += 14
    recommendations.push('Mulai kebiasaan jalan kaki santai 20–30 menit minimal 3–5 kali seminggu.')
  } else if (form.activity === 'sedang') {
    score += 6
  }

  // 6. Merokok
  if (form.smoking === 'aktif') {
    score += 12
    recommendations.push('Mengurangi hingga berhenti merokok secara bertahap sangat efektif menurunkan risiko hipertensi & jantung.')
  } else if (form.smoking === 'pasif') {
    score += 5
  }

  // 7. Keluhan ringan / belum pernah cek
  if (form.mildSymptoms === 'ya') {
    score += 10
    recommendations.push('Keluhan seperti sering pusing tengkuk, cepat lelah, atau sering haus malam sebaiknya segera dikonfirmasi lewat cek fisik ringan.')
  }

  if (recommendations.length === 0) {
    recommendations.push('Pertahankan pola makan seimbang, tidur cukup 7–8 jam, dan cek kesehatan preventif setiap 3–6 bulan.')
  }

  const clampedScore = Math.max(5, Math.min(98, score))
  const meta = getRiskMeta(clampedScore)

  return {
    score: clampedScore,
    bmi,
    ...meta,
    recommendations,
    suggestCheckup: clampedScore >= 35,
  }
}

export function generateBookingCode() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `CD-KJ-${num}`
}
