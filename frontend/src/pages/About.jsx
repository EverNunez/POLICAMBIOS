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

const objectiveKeys = [
  'aboutObjectiveOne',
  'aboutObjectiveTwo',
  'aboutObjectiveThree',
  'aboutObjectiveFour',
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
            eyebrow={t('aboutPurposeEyebrow')}
            title={t('aboutProblemTitle')}
            description={t('aboutProblemDescription')}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="surface-card interactive-card p-5">
              <Target className="text-[#A7EBF2]" size={30} />
              <h3 className="mt-4 text-xl font-black text-white">
                {t('aboutGeneralObjectiveTitle')}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {t('aboutGeneralObjectiveDescription')}
              </p>
            </div>
            <div className="surface-card interactive-card p-5">
              <CheckCircle2 className="text-[#A7EBF2]" size={30} />
              <h3 className="mt-4 text-xl font-black text-white">
                {t('aboutWhoHelpsTitle')}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {t('aboutWhoHelpsDescription')}
              </p>
            </div>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-blue">
        <div className="section-inner">
          <SectionTitle
            eyebrow={t('aboutSpecificObjectivesEyebrow')}
            title={t('aboutSpecificObjectivesTitle')}
            description={t('aboutSpecificObjectivesDescription')}
          />

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {objectiveKeys.map((objectiveKey) => (
              <div
                key={objectiveKey}
                className="interactive-card flex gap-3 rounded-3xl border border-white/10 bg-[#011C40]/70 p-5 text-slate-200"
              >
                <CheckCircle2 className="shrink-0 text-[#A7EBF2]" size={22} />
                {t(objectiveKey)}
              </div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="section-wrap section-dark">
        <div className="section-inner">
          <SectionTitle
            eyebrow={t('aboutTechEyebrow')}
            title={t('aboutTechTitle')}
            description={t('aboutTechDescription')}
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
            eyebrow={t('aboutTeamEyebrow')}
            title={t('aboutTeamTitle')}
            description={t('aboutTeamDescription')}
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
