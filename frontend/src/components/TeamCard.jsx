import { motion } from 'framer-motion'
import useLanguage from '../hooks/useLanguage'


function TeamCard({ member, index }) {
  const { t } = useLanguage()
  const initials = member.nombre
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
  const role = t(`team${member.id}Role`, { fallback: member.rol })
  const cargo = t(`team${member.id}Cargo`, {
    fallback: member.cargoTecnico,
  })
  const description = t(`team${member.id}Description`, {
    fallback: member.descripcion,
  })

  return (
    <motion.article
      className="surface-card interactive-card p-5 text-center"
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.22 }}
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] text-2xl font-black text-[#011C40] shadow-xl shadow-[#54ACBF]/20">
        {initials}
      </div>
      <h3 className="mt-5 text-xl font-black text-white">{member.nombre}</h3>
      <p className="mt-2 text-sm font-black uppercase tracking-[0.16em] text-[#A7EBF2]">
        {role}
      </p>
      {cargo && (
        <p className="mt-3 rounded-2xl border border-[#A7EBF2]/16 bg-[#A7EBF2]/10 px-3 py-2 text-sm font-bold leading-5 text-[#DFFBFF]">
          {cargo}
        </p>
      )}
      {description && (
        <p className="mt-3 min-h-10 text-sm leading-6 text-slate-300">
          {description}
        </p>
      )}
      <p className="mt-5 text-xs font-black uppercase tracking-[0.2em] text-[#A7EBF2]">
        {t('teamMember')} {index + 1}
      </p>
    </motion.article>
  )
}

export default TeamCard
