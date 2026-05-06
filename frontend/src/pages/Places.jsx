import { useEffect, useMemo, useState } from 'react'
import DataNotice from '../components/DataNotice'
import ErrorMessage from '../components/ErrorMessage'
import ExchangeHouseCard from '../components/ExchangeHouseCard'
import LoadingSpinner from '../components/LoadingSpinner'
import PageHeader from '../components/PageHeader'
import SectionTitle from '../components/SectionTitle'
import useCotizaciones from '../hooks/useCotizaciones'
import useLanguage from '../hooks/useLanguage'
import { api } from '../services/api'

function Places() {
  const { t } = useLanguage()
  const [houses, setHouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const {
    cotizaciones,
    error: quotesError,
    loading: quotesLoading,
  } = useCotizaciones()

  useEffect(() => {
    api
      .getCasasCambio()
      .then((payload) => {
        setHouses(payload.data)
        setError('')
      })
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false))
  }, [])

  const quotesByHouse = useMemo(() => {
    const map = new Map()
    cotizaciones.forEach((quote) => {
      const houseId = quote.casaCambio?.id
      if (houseId) {
        map.set(houseId, [...(map.get(houseId) || []), quote])
      }
    })
    return map
  }, [cotizaciones])

  return (
    <main>
      <PageHeader
        eyebrow={t('places')}
        title={t('placesHeaderTitle')}
        description={t('placesHeaderDescription')}
      />

      <section className="section-wrap section-dark">
        <div className="section-inner">
          <div className="mb-8">
            <DataNotice />
          </div>

          <SectionTitle
            eyebrow="Directorio"
            title="Locales incluidos en el demo"
            description="Estos registros pertenecen a locales del centro de Ciudad del Este y usan cotizaciones de ejemplo."
          />

          <div className="mt-8">
            {loading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {quotesError && <ErrorMessage message={quotesError} />}
            {quotesLoading && !loading && (
              <div className="mb-5">
                <LoadingSpinner label="Actualizando cotizaciones..." />
              </div>
            )}
            {!loading && !error && (
              <div className="grid gap-5 lg:grid-cols-2">
                {houses.map((house) => (
                  <ExchangeHouseCard
                    key={house.id}
                    house={house}
                    quotes={quotesByHouse.get(house.id) || []}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Places
