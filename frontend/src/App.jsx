import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import { LanguageProvider } from './context/LanguageContext'
import About from './pages/About'
import BestPlaces from './pages/BestPlaces'
import CalculatorPage from './pages/CalculatorPage'
import Cotizaciones from './pages/Cotizaciones'
import Home from './pages/Home'
import Notices from './pages/Notices'
import Places from './pages/Places'

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.26, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/cotizaciones" element={<Cotizaciones />} />
          <Route path="/calculadora" element={<CalculatorPage />} />
          <Route path="/donde-conviene" element={<BestPlaces />} />
          <Route path="/lugares" element={<Places />} />
          <Route path="/avisos" element={<Notices />} />
          <Route path="/sobre" element={<About />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <div className="site-shell text-white">
          <Navbar />
          <AnimatedRoutes />
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  )
}

export default App
