import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { formatPercent } from '../utils/formatters'
import useLanguage from '../hooks/useLanguage'


function MiniTrendChart({ trend }) {
  const history = trend?.historial?.length ? trend.historial : [1, 1.2, 1.15, 1.35]
  const min = Math.min(...history)
  const max = Math.max(...history)
  const range = max - min || 1
  const { t } = useLanguage()
  const isDown = trend?.direccion === 'baja' || Number(trend?.variacion) < 0
  const label = String(trend?.etiqueta || '').toLowerCase().includes('oficial')
    ? t('officialReferenceTrend')
    : t('exampleTrend')
  const color = isDown ? '#54ACBF' : '#A7EBF2'
  const points = history
    .map((value, index) => {
      const x = 8 + (index * 104) / Math.max(history.length - 1, 1)
      const y = 48 - ((value - min) / range) * 34
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.045] p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">
          {label}
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#A7EBF2]/10 px-2 py-1 text-xs font-bold text-[#DFFBFF]">
          {isDown ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
          {formatPercent(Math.abs(Number(trend?.variacion || 0)))}
        </span>
      </div>

      <svg
        className="mt-3 h-14 w-full overflow-visible"
        viewBox="0 0 120 56"
        role="img"
        aria-label={t('exampleTrendAria')}
      >
        <defs>
          <linearGradient id={`trend-${isDown ? 'down' : 'up'}`} x1="0" x2="1">
            <stop offset="0%" stopColor="#26658C" stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <polyline
          fill="none"
          points={points}
          stroke={`url(#trend-${isDown ? 'down' : 'up'})`}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        {points.split(' ').map((point) => {
          const [cx, cy] = point.split(',')
          return (
            <circle
              key={point}
              cx={cx}
              cy={cy}
              fill="#011C40"
              r="3"
              stroke={color}
              strokeWidth="2"
            />
          )
        })}
      </svg>
    </div>
  )
}

export default MiniTrendChart
