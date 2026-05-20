import { motion } from 'framer-motion'
import { AlertTriangle, Bell, Info, Megaphone } from 'lucide-react'
import useLanguage from '../hooks/useLanguage'

const iconByType = {
  importante: AlertTriangle,
  mercado: Bell,
  seguridad: Info,
  novedad: Megaphone,
}

function NoticeCard({ notice }) {
  const { t } = useLanguage()
  const Icon = iconByType[notice.tipo] || Bell
  const typeKey =
    notice.tipo === 'importante'
      ? 'noticeTypeImportante'
      : notice.tipo === 'mercado'
        ? 'noticeTypeMercado'
        : notice.tipo === 'seguridad'
          ? 'noticeTypeSeguridad'
          : 'noticeTypeNovedad'

  return (
    <motion.article
      className="surface-card interactive-card p-5"
      whileHover={{ y: -6 }}
      transition={{ duration: 0.22 }}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] text-[#011C40] shadow-lg shadow-[#54ACBF]/20">
          <Icon size={23} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill px-3 py-1 text-xs uppercase tracking-[0.14em]">
              {t(typeKey, { fallback: notice.tipo })}
            </span>
            <span className="text-sm text-slate-400">{notice.fecha}</span>
          </div>
          <h3 className="mt-4 text-xl font-black text-white">
            {t(`notice${notice.id}Title`, { fallback: notice.titulo })}
          </h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            {t(`notice${notice.id}Description`, {
              fallback: notice.descripcion,
            })}
          </p>
        </div>
      </div>
    </motion.article>
  )
}

export default NoticeCard
