import useLanguage from '../hooks/useLanguage'

const getOfficialUrl = (item) =>
  String(item?.website || item?.urlOficial || item?.sitioWeb || '').trim()

const isValidOfficialUrl = (url) => /^https?:\/\//i.test(url)

function OfficialLinkButton({
  item,
  className = 'btn-secondary px-4 py-2 text-sm',
  label,
  disabledLabel,
}) {
  const { t } = useLanguage()
  const url = getOfficialUrl(item)

  if (!isValidOfficialUrl(url)) {
    return (
      <button
        type="button"
        className="btn-ghost cursor-not-allowed px-4 py-2 text-sm text-slate-400"
        disabled
      >
        {disabledLabel || t('noOfficialPage')}
      </button>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {label || t('goOfficialPage')}
    </a>
  )
}

export default OfficialLinkButton

