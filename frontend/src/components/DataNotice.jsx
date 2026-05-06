import useLanguage from '../hooks/useLanguage'

function DataNotice() {
  const { t } = useLanguage()

  return (
    <div className="rounded-2xl border border-[#A7EBF2]/22 bg-[#A7EBF2]/10 px-4 py-3 text-sm font-medium text-[#DFFBFF] shadow-lg shadow-[#011C40]/20 backdrop-blur-xl">
      {t('pageReadyNotice')}
    </div>
  )
}

export default DataNotice
