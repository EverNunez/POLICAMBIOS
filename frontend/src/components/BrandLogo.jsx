import { BarChart3, Coins, Repeat2 } from 'lucide-react'
import useLanguage from '../hooks/useLanguage'

function BrandLogo({ compact = false }) {
  const { t } = useLanguage()

  return (
    <span className="group flex items-center gap-3">
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#011C40] text-[#A7EBF2] shadow-lg shadow-[#54ACBF]/20 ring-1 ring-[#A7EBF2]/30">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(167,235,242,0.65),transparent_34%),linear-gradient(135deg,rgba(84,172,191,0.65),rgba(2,56,89,0.95))]" />
        <Coins className="absolute left-2 top-2 text-[#DFFBFF]" size={17} />
        <Repeat2 className="relative z-10" size={24} />
        <BarChart3 className="absolute bottom-2 right-2 text-[#A7EBF2]" size={14} />
      </span>

      {!compact && (
        <span>
          <span className="block text-lg font-black tracking-wide text-white group-hover:text-[#A7EBF2]">
            POLICAMBIOS
          </span>
          <span className="hidden text-xs font-semibold text-[#A7EBF2] sm:block">
            {t('heroLocationShort')}
          </span>
        </span>
      )}
    </span>
  )
}

export default BrandLogo
