export const MAIN_CURRENCY_ORDER = ['PYG', 'USD', 'BRL', 'ARS', 'EUR']

export const sortCurrencies = (items = []) =>
  [...items].sort((a, b) => {
    const aIndex = MAIN_CURRENCY_ORDER.indexOf(a.codigo)
    const bIndex = MAIN_CURRENCY_ORDER.indexOf(b.codigo)
    const aRank = aIndex >= 0 ? aIndex : MAIN_CURRENCY_ORDER.length + 1
    const bRank = bIndex >= 0 ? bIndex : MAIN_CURRENCY_ORDER.length + 1

    if (aRank !== bRank) {
      return aRank - bRank
    }

    return String(a.codigo).localeCompare(String(b.codigo))
  })

export const formatCurrencyName = (currency, t) => {
  if (!currency) {
    return ''
  }

  const name = t ? t(`currencyName${currency.codigo}`, { fallback: currency.nombre }) : currency.nombre
  const country = t ? t(`currencyCountry${currency.codigo}`, { fallback: currency.pais }) : currency.pais

  return country ? `${name} (${country})` : name
}

export const getPrincipalCurrencies = (items = []) =>
  sortCurrencies(items).filter((currency) => currency.esPrincipal)
