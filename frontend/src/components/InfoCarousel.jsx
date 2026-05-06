import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  Landmark,
  MapPinned,
  Trophy,
} from 'lucide-react'

const slides = [
  {
    title: 'Compará cotizaciones',
    text: 'Revisá compra y venta de locales del centro en un solo lugar.',
    icon: Landmark,
    metric: '8 locales',
  },
  {
    title: 'Encontrá dónde conviene más',
    text: 'El comparador detecta la mejor opción según moneda, operación y monto.',
    icon: Trophy,
    metric: 'modo auto',
  },
  {
    title: 'Calculá compra y venta',
    text: 'Convertí entre guaraníes, dólares, reales, euros y pesos.',
    icon: Calculator,
    metric: 'en segundos',
  },
  {
    title: 'Consultá casas de cambio del centro',
    text: 'Mirá dirección, horario, monedas disponibles y enlaces útiles de la zona centro.',
    icon: MapPinned,
    metric: 'Centro CDE',
  },
]

function InfoCarousel() {
  const [active, setActive] = useState(0)
  const slide = slides[active]
  const Icon = slide.icon

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActive((value) => (value + 1) % slides.length)
    }, 4600)

    return () => window.clearInterval(interval)
  }, [])

  const goTo = (direction) => {
    setActive((value) => {
      if (direction === 'next') {
        return (value + 1) % slides.length
      }

      return value === 0 ? slides.length - 1 : value - 1
    })
  }

  return (
    <div className="surface-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#A7EBF2]">
            Guía rápida
          </p>
          <p className="mt-2 text-sm text-slate-300">
            Conceptos principales del proyecto
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="icon-button"
            onClick={() => goTo('prev')}
            aria-label="Anterior"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => goTo('next')}
            aria-label="Siguiente"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_0.72fr]">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.title}
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.34, ease: 'easeOut' }}
            className="min-h-[15rem] rounded-3xl border border-white/10 bg-white/[0.055] p-6"
          >
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] text-[#011C40] shadow-lg shadow-[#54ACBF]/20">
              <Icon size={30} />
            </span>
            <p className="mt-7 text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
              {slide.metric}
            </p>
            <h3 className="mt-3 text-3xl font-black text-white">
              {slide.title}
            </h3>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
              {slide.text}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="grid gap-3">
          {slides.map((item, index) => {
            const ActiveIcon = item.icon
            const isActive = index === active

            return (
              <button
                key={item.title}
                type="button"
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left ${
                  isActive
                    ? 'border-[#A7EBF2]/50 bg-[#A7EBF2]/14'
                    : 'border-white/10 bg-white/[0.035] hover:bg-white/[0.07]'
                }`}
                onClick={() => setActive(index)}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isActive
                      ? 'bg-[#A7EBF2] text-[#011C40]'
                      : 'bg-white/8 text-[#A7EBF2]'
                  }`}
                >
                  <ActiveIcon size={19} />
                </span>
                <span>
                  <span className="block text-sm font-black text-white">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {item.metric}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {slides.map((item, index) => (
          <button
            key={item.title}
            type="button"
            className={`h-2 rounded-full transition-all ${
              index === active ? 'w-12 bg-[#A7EBF2]' : 'w-2 bg-white/25'
            }`}
            onClick={() => setActive(index)}
            aria-label={`Ver ${item.title}`}
          />
        ))}
      </div>
    </div>
  )
}

export default InfoCarousel
