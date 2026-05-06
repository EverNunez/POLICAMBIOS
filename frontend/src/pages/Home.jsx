import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeDollarSign, Building2, ShieldCheck } from 'lucide-react'
import AnimatedSection from '../components/AnimatedSection'
import BestOptionCard from '../components/BestOptionCard'
import Calculator from '../components/Calculator'
import CurrencyCard from '../components/CurrencyCard'
import DataNotice from '../components/DataNotice'
import ErrorMessage from '../components/ErrorMessage'
import Hero from '../components/Hero'
import InfoCarousel from '../components/InfoCarousel'
import LoadingSpinner from '../components/LoadingSpinner'
import NoticeCard from '../components/NoticeCard'
import SectionTitle from '../components/SectionTitle'
import StatCard from '../components/StatCard'
import TeamCard from '../components/TeamCard'
import useCotizaciones from '../hooks/useCotizaciones'
import { api } from '../services/api'

function Home() {
  const [data, setData] = useState({
    notices: [],
    best: [],
    team: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const {
    cotizaciones: quotes,
    error: quotesError,
    lastUpdated: quotesLastUpdated,
    loading: quotesLoading,
  } = useCotizaciones()

  useEffect(() => {
    const cargarDatos = () => {
      Promise.all([
        api.getAvisos(),
        api.getMejorOpcion(),
        api.getIntegrantes(),
      ])
        .then(([notices, best, team]) => {
          setData({
            notices: notices.data,
            best: best.data.resumen,
            team: team.data,
          })
          setError('')
        })
        .catch((apiError) => setError(apiError.message))
        .finally(() => setLoading(false))
    }

    cargarDatos()

    const interval = window.setInterval(cargarDatos, 60000)

    return () => window.clearInterval(interval)
  }, [])

  const highlightedQuotes = ['USD', 'BRL', 'ARS', 'EUR']
    .map((code) => quotes.find((quote) => quote.moneda?.codigo === code))
    .filter(Boolean)
  const recentNotices = data.notices.slice(0, 3)

  return (
    <main>
      <Hero quotes={quotes} lastUpdated={quotesLastUpdated} />

      <section className="section-wrap section-dark py-10">
        <div className="section-inner">
          <DataNotice />
        </div>
      </section>

      <AnimatedSection className="section-wrap section-dark pt-6">
        <div className="section-inner grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionTitle
              eyebrow="Cómo funciona"
              title="Toda la comparación en una sola experiencia"
              description="POLICAMBIOS organiza cotizaciones, cálculos y lugares para que una persona pueda decidir con más claridad."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <StatCard
                label="Monedas"
                value="USD, BRL, EUR, ARS"
                detail="Cotizaciones de ejemplo para las monedas principales."
              />
              <StatCard
                label="Cobertura"
                value="Centro CDE"
                detail="Casas de cambio de ejemplo del centro de Ciudad del Este."
              />
              <StatCard
                label="Actualización"
                value="60s"
                detail="El frontend vuelve a consultar la API automáticamente."
              />
            </div>
          </div>
          <InfoCarousel />
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-blue">
        <div className="section-inner">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle
              eyebrow="Mercado"
              title="Cotizaciones destacadas"
              description="Muestra rápida de compra y venta según los datos de ejemplo cargados desde la API."
            />
            <Link to="/cotizaciones" className="btn-primary px-5 py-3">
              Ver todas
              <ArrowRight size={17} />
            </Link>
          </div>

          {quotesLoading && (
            <div className="mt-8">
              <LoadingSpinner />
            </div>
          )}
          {quotesError && (
            <div className="mt-8">
              <ErrorMessage message={quotesError} />
            </div>
          )}
          {!quotesLoading && !quotesError && (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {highlightedQuotes.map((quote) => (
                <CurrencyCard key={quote.id} quote={quote} />
              ))}
            </div>
          )}
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-dark">
        <div className="section-inner grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <SectionTitle
              eyebrow="Cálculo rápido"
              title="Mini calculadora"
              description="Calculá cuánto recibirías y dejá que el sistema recomiende la mejor casa de cambio del demo."
            />
            <div className="mt-8">
              <Calculator compact />
            </div>
          </div>

          <div>
            <SectionTitle
              eyebrow="Mejores opciones"
              title="Opciones del día"
              description="Resumen automático para compra y venta de monedas principales."
            />
            <div className="mt-8 grid gap-5">
              {!loading &&
                !error &&
                data.best.slice(0, 2).map((option) => (
                  <BestOptionCard
                    key={option.moneda.codigo}
                    option={option}
                    type="comprar"
                  />
                ))}
            </div>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-blue">
        <div className="section-inner">
          <SectionTitle
            eyebrow="Avisos recientes"
            title="Información importante"
            description="Mensajes útiles sobre el uso del sistema, variaciones y cuidados antes de operar."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {recentNotices.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-dark">
        <div className="section-inner grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionTitle
              eyebrow="Sobre el proyecto"
              title="Una herramienta académica con mirada práctica"
              description="El objetivo es facilitar la comparación de cotizaciones, reducir dudas y mostrar cómo una solución web puede ordenar información financiera local."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/sobre" className="btn-primary px-5 py-3">
                Conocer proyecto
                <ShieldCheck size={17} />
              </Link>
              <Link to="/lugares" className="btn-secondary px-5 py-3">
                Ver lugares
                <Building2 size={17} />
              </Link>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {data.team.map((member, index) => (
              <TeamCard key={member.id} member={member} index={index} />
            ))}
          </div>
        </div>
      </AnimatedSection>

      <section className="section-wrap section-light-accent py-12">
        <div className="section-inner flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em]">
              <BadgeDollarSign size={18} />
              Listo para presentar
            </p>
            <h2 className="mt-2 text-3xl font-black">
              Compará, calculá y decidí con una sola plataforma.
            </h2>
          </div>
          <Link
            to="/donde-conviene"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#011C40] px-6 py-3 font-bold text-white shadow-xl shadow-[#011C40]/20 hover:-translate-y-1"
          >
            Buscar mejor opción
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Home
