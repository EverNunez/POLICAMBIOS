import { motion } from 'framer-motion'

function StatCard({ label, value, detail }) {
  return (
    <motion.article
      className="surface-card interactive-card p-5"
      whileHover={{ y: -5 }}
      transition={{ duration: 0.22 }}
    >
      <p className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-white">{value}</p>
      {detail && <p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p>}
    </motion.article>
  )
}

export default StatCard
