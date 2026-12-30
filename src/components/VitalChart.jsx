import { useEffect, useState } from 'react'
import { Activity, Droplets, Scale, PlusCircle } from 'lucide-react'
import { formatDateIndo } from '../utils/healthUtils'

export default function VitalChart({ vitals = [], onAddVital }) {
  const [metric, setMetric] = useState('bp')
  const [selectedIndex, setSelectedIndex] = useState(null)

  const vitalsKey = vitals.map((v) => v.id || v.date).join('|')
  useEffect(() => {
    setSelectedIndex(null)
  }, [vitalsKey])

  const sorted = [...vitals].sort((a, b) => new Date(a.date) - new Date(b.date))
  const activeIdx = selectedIndex !== null && selectedIndex < sorted.length ? selectedIndex : sorted.length - 1

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
        <p className="text-sm font-medium text-slate-600">Belum ada riwayat catatan vital untuk profil ini.</p>
        <button
          type="button"
          onClick={onAddVital}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          Catat Vital Pertama (+15 Poin)
        </button>
      </div>
    )
  }

  const width = 540
  const height = 215
  const padLeft = 40
  const padRight = 68
  const padY = 28
  const innerW = width - padLeft - padRight
  const innerH = height - padY * 2

  let minVal = 60
  let maxVal = 170
  let refHigh = 140
  let refNormal = 120
  let unit = 'mmHg'

  if (metric === 'glucose') {
    const vals = sorted.map((v) => v.glucose || 100)
    minVal = Math.min(70, Math.min(...vals) - 15)
    maxVal = Math.max(210, Math.max(...vals) + 15)
    refHigh = 200
    refNormal = 140
    unit = 'mg/dL'
  } else if (metric === 'weight') {
    const vals = sorted.map((v) => v.weight || 60)
    minVal = Math.max(35, Math.floor(Math.min(...vals) - 5))
    maxVal = Math.ceil(Math.max(...vals) + 5)
    refHigh = null
    refNormal = null
    unit = 'kg'
  } else {
    const sysVals = sorted.map((v) => v.systolic || 120)
    const diaVals = sorted.map((v) => v.diastolic || 80)
    minVal = Math.min(60, Math.min(...diaVals) - 10)
    maxVal = Math.max(165, Math.max(...sysVals) + 12)
  }

  const getX = (idx) => {
    if (sorted.length === 1) return padLeft + innerW / 2
    return padLeft + (idx / (sorted.length - 1)) * innerW
  }

  const getY = (val) => {
    const clamped = Math.max(minVal, Math.min(maxVal, val))
    const ratio = (clamped - minVal) / (maxVal - minVal || 1)
    return padY + innerH - ratio * innerH
  }

  const buildPath = (getter) =>
    sorted
      .map((item, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(getter(item)).toFixed(1)}`)
      .join(' ')

  const primaryPath =
    metric === 'bp'
      ? buildPath((v) => v.systolic)
      : metric === 'glucose'
        ? buildPath((v) => v.glucose)
        : buildPath((v) => v.weight)

  const secondaryPath = metric === 'bp' ? buildPath((v) => v.diastolic) : null
  const activePoint = sorted[activeIdx]

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Grafik Tren Pemantauan Vital</h3>
          <p className="text-xs text-slate-500">Klik titik grafik untuk melihat detail hasil & lokasi cek</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'bp', label: 'Tensi', icon: Activity },
            { id: 'glucose', label: 'Gula Darah', icon: Droplets },
            { id: 'weight', label: 'Berat', icon: Scale },
          ].map((tab) => {
            const Icon = tab.icon
            const active = metric === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMetric(tab.id)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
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

      {/* Selected Point Pill */}
      {activePoint && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50/70 border border-teal-100 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-teal-900">{formatDateIndo(activePoint.date)}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600">{activePoint.location || 'Catatan Rutin'}</span>
          </div>
          <div className="font-bold tabular-nums text-teal-800">
            {metric === 'bp' && `${activePoint.systolic}/${activePoint.diastolic} mmHg`}
            {metric === 'glucose' && `${activePoint.glucose} mg/dL`}
            {metric === 'weight' && `${activePoint.weight} kg`}
          </div>
        </div>
      )}

      {/* SVG Chart */}
      <div className="mt-3 w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none block">
          {/* Reference threshold lines */}
          {refHigh !== null && (
            <g>
              <line
                x1={padLeft}
                x2={width - padRight + 10}
                y1={getY(refHigh)}
                y2={getY(refHigh)}
                stroke="#FDA4AF"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
              <text x={width - 4} y={getY(refHigh) + 3} textAnchor="end" fontSize="9.5" fill="#E11D48" fontWeight="700">
                Batas {refHigh}
              </text>
            </g>
          )}
          {refNormal !== null && (
            <g>
              <line
                x1={padLeft}
                x2={width - padRight + 10}
                y1={getY(refNormal)}
                y2={getY(refNormal)}
                stroke="#6EE7B7"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
              <text x={width - 4} y={getY(refNormal) + 3} textAnchor="end" fontSize="9.5" fill="#059669" fontWeight="700">
                Ideal {refNormal}
              </text>
            </g>
          )}

          {/* Baseline axis */}
          <line x1={padLeft} x2={width - padRight + 10} y1={height - padY} y2={height - padY} stroke="#E2E8F0" strokeWidth="1" />

          {/* Y-axis min/max labels */}
          <text x={8} y={padY + 4} fontSize="10" fill="#94A3B8" className="tabular-nums">
            {Math.round(maxVal)}
          </text>
          <text x={8} y={height - padY} fontSize="10" fill="#94A3B8" className="tabular-nums">
            {Math.round(minVal)}
          </text>

          {/* Secondary line (Diastolic) */}
          {secondaryPath && (
            <path
              d={secondaryPath}
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="2.2"
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Primary line */}
          <path
            d={primaryPath}
            fill="none"
            stroke="#0D9488"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {sorted.map((item, idx) => {
            const cx = getX(idx)
            const primaryVal = metric === 'bp' ? item.systolic : metric === 'glucose' ? item.glucose : item.weight
            const cy = getY(primaryVal)
            const isSelected = idx === activeIdx
            return (
              <g key={item.id || idx} onClick={() => setSelectedIndex(idx)} className="cursor-pointer">
                {metric === 'bp' && (
                  <circle
                    cx={cx}
                    cy={getY(item.diastolic)}
                    r={isSelected ? 4.8 : 3.5}
                    fill="#FFFFFF"
                    stroke="#0EA5E9"
                    strokeWidth="2.2"
                  />
                )}
                {isSelected && <circle cx={cx} cy={cy} r="10" fill="#0D9488" opacity="0.16" />}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5.5 : 4.2}
                  fill={isSelected ? '#0D9488' : '#FFFFFF'}
                  stroke="#0D9488"
                  strokeWidth="2.5"
                />
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={isSelected ? '#0F766E' : '#475569'}
                >
                  {metric === 'bp' ? `${item.systolic}/${item.diastolic}` : primaryVal}
                </text>
                <text x={cx} y={height - 8} textAnchor="middle" fontSize="9.5" fill="#64748B">
                  {formatDateIndo(item.date).slice(0, 6)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend & CTA */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
            {metric === 'bp' ? 'Sistolik (atas)' : metric === 'glucose' ? `Gula Darah (${unit})` : `Berat (${unit})`}
          </span>
          {metric === 'bp' && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              Diastolik (bawah)
            </span>
          )}
          {refHigh !== null && (
            <span className="inline-flex items-center gap-1.5 text-rose-600">
              <span className="h-0.5 w-3 bg-rose-400" /> Batas Waspada ({refHigh})
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onAddVital}
          className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          Catat Vital Baru
        </button>
      </div>
    </div>
  )
}
