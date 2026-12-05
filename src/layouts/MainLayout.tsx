import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { pageTransitionVariants } from '../animations/variants'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function MainLayout({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()

  return (
    <div className="min-h-screen flex flex-col bg-[#050507] text-slate-100 bg-grid-pattern">
      <Navbar />
      <motion.main
        variants={reduced ? undefined : pageTransitionVariants}
        initial={reduced ? undefined : 'initial'}
        animate={reduced ? undefined : 'animate'}
        exit={reduced ? undefined : 'exit'}
        className="flex-1"
      >
        {children}
      </motion.main>
      <Footer />
    </div>
  )
}
