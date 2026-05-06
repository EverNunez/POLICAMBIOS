import Calculator from '../components/Calculator'
import DataNotice from '../components/DataNotice'
import PageHeader from '../components/PageHeader'
import SectionTitle from '../components/SectionTitle'
import useLanguage from '../hooks/useLanguage'

function CalculatorPage() {
  const { t } = useLanguage()

  return (
    <main>
      <PageHeader
        eyebrow={t('calculator')}
        title={t('calculatorHeaderTitle')}
        description={t('calculatorHeaderDescription')}
      />

      <section className="section-wrap section-dark">
        <div className="section-inner max-w-5xl">
          <SectionTitle
            eyebrow={t('calculator')}
            title={t('calculatorToolTitle')}
            description={t('calculatorToolDescription')}
          />
          <div className="mt-8">
            <DataNotice />
          </div>
          <div className="mt-8">
            <Calculator />
          </div>
        </div>
      </section>
    </main>
  )
}

export default CalculatorPage
