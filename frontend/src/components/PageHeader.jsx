import DataNotice from './DataNotice'
import { motion } from 'framer-motion'

function PageHeader({ eyebrow, title, description }) {
  return (
    <section className="soft-grid relative overflow-hidden bg-[radial-gradient(circle_at_18%_10%,#26658C_0,#023859_42%,#011C40_78%)]">
      <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[#A7EBF2]/10 blur-3xl" />
      <div className="divider-glow absolute inset-x-0 bottom-0" />
      <motion.div
        className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: 'easeOut' }}
      >
        <p className="mb-4 text-sm font-black uppercase tracking-[0.22em] text-[#A7EBF2]">
          {eyebrow}
        </p>
        <h1 className="gradient-title max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
          {title}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-200">
          {description}
        </p>
        <div className="mt-6 max-w-3xl">
          <DataNotice />
        </div>
      </motion.div>
    </section>
  )
}

export default PageHeader
