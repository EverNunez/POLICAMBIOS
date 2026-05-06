export const formatMoney = (value, currency = 'PYG') => {
  const number = Number(value || 0)

  if (currency === 'PYG') {
    return `Gs. ${number.toLocaleString('es-PY', {
      maximumFractionDigits: 0,
    })}`
  }

  return `${currency} ${number.toLocaleString('es-PY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export const formatRate = (value, currencyCode = '') => {
  const number = Number(value || 0)
  const decimals = currencyCode === 'ARS' ? 3 : number < 10 ? 2 : 0

  return number.toLocaleString('es-PY', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export const formatPercent = (value) =>
  `${Number(value || 0).toLocaleString('es-PY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`

export const formatDateTime = (value) => {
  if (!value) {
    return 'Sin fecha'
  }

  return new Intl.DateTimeFormat('es-PY', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
