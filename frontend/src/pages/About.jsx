import { useEffect, useState } from 'react'
import { CheckCircle2, Database, Server, Smartphone, Target } from 'lucide-react'
import AnimatedSection from '../components/AnimatedSection'
import ErrorMessage from '../components/ErrorMessage'
import LanguageSection from '../components/LanguageSection'
import LoadingSpinner from '../components/LoadingSpinner'
import PageHeader from '../components/PageHeader'
import SectionTitle from '../components/SectionTitle'
import TeamCard from '../components/TeamCard'
import useLanguage from '../hooks/useLanguage'
import { api } from '../services/api'

const objectives = [
  'Centralizar cotizaciones de compra y venta en una interfaz clara.',
  'Permitir cálculos rápidos entre guaraníes y monedas extranjeras.',
  'Comparar casas de cambio para identificar la opción más conveniente.',
  'Preparar una estructura lista para integrar datos reales más adelante.',
]

const tech = [
  { label: 'React + Vite', icon: Smartphone },
  { label: 'Tailwind CSS', icon: CheckCircle2 },
  { label: 'Node.js + Express', icon: Server },
  { label: 'PostgreSQL', icon: Database },
]

function About() {
  const { t } = useLanguage()
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getIntegrantes()
      .then((payload) => {
        setTeam(payload.data)
        setError('')
      })
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main>
      <PageHeader
        eyebrow={t('about')}
        title={t('aboutHeaderTitle')}
        description={t('aboutHeaderDescription')}
      />

      <AnimatedSection className="section-wrap section-dark">
        <div className="section-inner grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionTitle
            eyebrow="Propósito"
            title="Qué problema soluciona"
            description="Muchas personas consultan cotizaciones en distintos lugares antes de cambiar dinero. POLICAMBIOS propone reunir esa información en una sola plataforma, comparar valores y calcular resultados antes de acercarse a un local."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="surface-card interactive-card p-5">
              <Target className="text-[#A7EBF2]" size={30} />
              <h3 className="mt-4 text-xl font-black text-white">
                Objetivo general
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Desarrollar una página web responsive que permita comparar
                cotizaciones y calcular cambios de moneda de forma simple.
              </p>
            </div>
            <div className="surface-card interactive-card p-5">
              <CheckCircle2 className="text-[#A7EBF2]" size={30} />
              <h3 className="mt-4 text-xl font-black text-white">
                A quien ayuda
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Ayuda a estudiantes, turistas, compradores y personas que
                necesitan estimar dónde conviene cambiar dinero en el centro de CDE.
              </p>
            </div>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-blue">
        <div className="section-inner">
          <SectionTitle
            eyebrow="Objetivos específicos"
            title="Lo que incluye esta versión"
            description="La aplicación queda lista para presentar y preparada para crecer."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {objectives.map((objective) => (
              <div
                key={objective}
                className="interactive-card flex gap-3 rounded-3xl border border-white/10 bg-[#011C40]/70 p-5 text-slate-200"
              >
                <CheckCircle2 className="shrink-0 text-[#A7EBF2]" size={22} />
                {objective}
              </div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-dark">
        <div className="section-inner">
          <SectionTitle
            eyebrow="Tecnologías"
            title="Stack utilizado"
            description="Frontend moderno, backend API y base de datos preparada para PostgreSQL."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tech.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.label}
                  className="surface-card interactive-card p-5"
                >
                  <Icon className="text-[#A7EBF2]" size={28} />
                  <p className="mt-4 text-lg font-black text-white">
                    {item.label}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-dark">
        <div className="section-inner">
          <LanguageSection />
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-blue">
        <div className="section-inner">
          <SectionTitle
            eyebrow="Integrantes"
            title="Equipo del proyecto"
            description="Tarjetas de integrantes preparadas para la presentación."
          />
          <div className="mt-8">
            {loading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {!loading && !error && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {team.map((member, index) => (
                  <TeamCard key={member.id} member={member} index={index} />
                ))}
              </div>
            )}
          </div>
        </div>
      </AnimatedSection>
    </main>
  )
}

export default About
