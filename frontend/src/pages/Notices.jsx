import { useEffect, useState } from 'react'
import ErrorMessage from '../components/ErrorMessage'
import LoadingSpinner from '../components/LoadingSpinner'
import NoticeCard from '../components/NoticeCard'
import PageHeader from '../components/PageHeader'
import SectionTitle from '../components/SectionTitle'
import useLanguage from '../hooks/useLanguage'
import { api } from '../services/api'

function Notices() {
  const { t } = useLanguage()
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getAvisos()
      .then((payload) => {
        setNotices(payload.data)
        setError('')
      })
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main>
      <PageHeader
        eyebrow={t('notices')}
        title={t('noticesHeaderTitle')}
        description={t('noticesHeaderDescription')}
      />

      <section className="section-wrap section-dark">
        <div className="section-inner">
          <SectionTitle
            eyebrow="Comunicados"
            title="Avisos importantes"
            description="Antes de operar con dinero real, confirmá siempre con el local correspondiente."
          />

          <div className="mt-8">
            {loading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {!loading && !error && (
              <div className="grid gap-5 md:grid-cols-2">
                {notices.map((notice) => (
                  <NoticeCard key={notice.id} notice={notice} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Notices
