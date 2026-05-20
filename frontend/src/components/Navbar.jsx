import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Calculator, Menu, ShieldCheck, X } from 'lucide-react'
import useLanguage from '../hooks/useLanguage'
import BrandLogo from './BrandLogo'
import LanguageSelector from './LanguageSelector'

const links = [
  { to: '/', labelKey: 'home' },
  { to: '/cotizaciones', labelKey: 'quotes' },
  { to: '/calculadora', labelKey: 'calculator' },
  { to: '/donde-conviene', labelKey: 'bestOption' },
  { to: '/lugares', labelKey: 'places' },
  { to: '/avisos', labelKey: 'notices' },
  { to: '/sobre', labelKey: 'about' },
]

const linkClass = ({ isActive }) =>
  `relative rounded-full px-3.5 py-2 text-sm font-bold ${
    isActive
      ? 'bg-[#A7EBF2] text-[#011C40] shadow-lg shadow-[#54ACBF]/20'
      : 'text-slate-200 hover:bg-white/10 hover:text-white'
  }`

const panelLinkClass = ({ isActive }) =>
  `flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-bold transition ${
    isActive
      ? 'border-[#A7EBF2]/55 bg-[#A7EBF2]/16 text-[#DFFBFF]'
      : 'border-white/10 bg-white/[0.035] text-slate-200 hover:border-[#A7EBF2]/30 hover:bg-white/[0.07]'
  }`

function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll)

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-[#A7EBF2]/18 bg-[#011C40]/86 shadow-2xl shadow-[#011C40]/50 backdrop-blur-2xl'
          : 'border-white/10 bg-[#011C40]/60 backdrop-blur-xl'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <NavLink
          to="/"
          className="group flex items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <BrandLogo />
        </NavLink>

        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.045] p-1 lg:flex">
          {links.filter((link) => !link.panelOnly).map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {t(link.labelKey)}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <NavLink
            to="/calculadora"
            className="btn-primary px-4 py-2 text-sm"
          >
            <Calculator size={16} />
            {t('calculate')}
          </NavLink>
          <NavLink
            to="/donde-conviene"
            className="btn-secondary px-4 py-2 text-sm"
          >
            <ShieldCheck size={16} />
            {t('compare')}
          </NavLink>
        </div>

        <button
          type="button"
          className="icon-button shrink-0"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? t('closeMenu') : t('openMenu')}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              className="fixed inset-0 top-[72px] z-40 bg-[#011C40]/45 backdrop-blur-sm"
              aria-label={t('closeMenu')}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            />

            <motion.aside
              className="fixed right-4 top-[88px] z-[60] max-h-[calc(100vh-104px)] w-[min(92vw,390px)] overflow-y-auto overflow-x-hidden overscroll-contain rounded-3xl border border-[#A7EBF2]/18 bg-[#011C40]/96 p-4 shadow-2xl shadow-[#011C40]/70 backdrop-blur-2xl"
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.98 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
                    {t('quickMenu')}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    {t('menuDescription')}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setOpen(false)}
                  aria-label={t('closeMenu')}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-4 grid gap-2">
                {links.map((link, index) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18, delay: index * 0.025 }}
                  >
                    <NavLink
                      to={link.to}
                      className={panelLinkClass}
                      onClick={() => setOpen(false)}
                    >
                      {t(link.labelKey)}
                    </NavLink>
                  </motion.div>
                ))}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <NavLink
                  to="/calculadora"
                  className="btn-primary justify-center px-4 py-3 text-sm"
                  onClick={() => setOpen(false)}
                >
                  <Calculator size={16} />
                  {t('calculate')}
                </NavLink>
                <NavLink
                  to="/donde-conviene"
                  className="btn-secondary justify-center px-4 py-3 text-sm"
                  onClick={() => setOpen(false)}
                >
                  <ShieldCheck size={16} />
                  {t('compare')}
                </NavLink>
              </div>

              <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                <LanguageSelector />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
