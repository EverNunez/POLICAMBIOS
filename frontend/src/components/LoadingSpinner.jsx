import useLanguage from '../hooks/useLanguage'

function LoadingSpinner({ label }) {
  const { t } = useLanguage()

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#A7EBF2]/20 bg-[#023859]/70 px-4 py-3 text-sm font-semibold text-[#A7EBF2] shadow-lg shadow-[#011C40]/20">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#A7EBF2]/30 border-t-[#A7EBF2]" />
      {label || t('loadingInfo')}
    </div>
  )
}

export default LoadingSpinner

