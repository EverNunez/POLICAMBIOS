import { Link } from 'react-router-dom'
import { Code2, GraduationCap, MapPin } from 'lucide-react'
import BrandLogo from './BrandLogo'

const links = [
  ['Cotizaciones', '/cotizaciones'],
  ['Calculadora', '/calculadora'],
  ['Dónde conviene más', '/donde-conviene'],
  ['Lugares', '/lugares'],
]

function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[#A7EBF2]/14 bg-[#010f24]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A7EBF2]/50 to-transparent" />
      <div className="absolute -left-24 top-10 h-56 w-56 rounded-full bg-[#54ACBF]/10 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-[#A7EBF2]/8 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.35fr_0.85fr_0.85fr_1fr] lg:px-8">
        <div>
          <BrandLogo />
          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">
            Plataforma académica con interfaz financiera moderna para comparar
            cotizaciones, calcular cambios y consultar casas de cambio del centro.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
            Navegación
          </h3>
          <div className="mt-4 grid gap-2 text-sm text-slate-300">
            {links.map(([label, to]) => (
              <Link key={to} to={to} className="hover:text-[#A7EBF2]">
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
            Stack
          </h3>
          <div className="mt-4 grid gap-2 text-sm text-slate-300">
            <span>React + Vite</span>
            <span>Tailwind CSS</span>
            <span>Framer Motion</span>
            <span>Node.js + Express</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#A7EBF2]/16 bg-white/[0.045] p-5">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
            Presentación
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Datos de ejemplo para presentación académica. Confirmá valores con
            el local antes de realizar operaciones reales.
          </p>
          <div className="mt-5 grid gap-3 text-sm text-[#A7EBF2]">
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} />
              Centro de Ciudad del Este, Paraguay
            </span>
            <span className="inline-flex items-center gap-2">
              <GraduationCap size={16} />
              Proyecto académico
            </span>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 px-4 py-5">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>POLICAMBIOS - datos de ejemplo para presentación.</span>
          <span className="inline-flex items-center gap-2">
            <Code2 size={16} />
            Frontend React
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
