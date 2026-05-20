import useLanguage from '../hooks/useLanguage'

function ErrorMessage({ message }) {
  const { t } = useLanguage()
  const displayMessage =
    message && !String(message).includes(' ') ? t(message) : message

  return (
    <div className="rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm font-semibold text-amber-100 shadow-lg shadow-[#011C40]/20">
      {displayMessage || t('loadError')}
    </div>
  )
}

export default ErrorMessage
