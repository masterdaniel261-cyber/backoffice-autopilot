'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'

export default function LandingPage() {
  const t = useTranslations('Landing')

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      
      {/* 1. Navigation */}
      <nav className="fixed top-0 w-full border-b border-white/10 bg-black/50 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">Back-office Autopilot</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-sm font-medium text-gray-300 hover:text-white transition">
              {t('login')}
            </Link>
            <Link href="/auth/sign-up" className="text-sm font-medium bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition shadow-[0_0_15px_rgba(255,255,255,0.2)]">
              {t('startFree')}
            </Link>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-gray-300 mb-8">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            {t('badge')}
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            {t('heroTitle')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">{t('heroTitleColored')}</span>.
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            {t('heroDesc')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/sign-up" className="w-full sm:w-auto bg-white text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-200 transition shadow-[0_0_30px_rgba(255,255,255,0.2)]">
              {t('startFree')}
            </Link>
            <Link href="#features" className="w-full sm:w-auto bg-white/5 border border-white/10 px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition">
              {t('discover')}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Fonctionnalités */}
      <section id="features" className="py-24 px-6 bg-black relative border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">{t('featTitle')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">{t('featSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Factures */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl hover:bg-white/[0.07] transition group">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-6 text-2xl">🧾</div>
              <h3 className="text-xl font-bold mb-3">{t('f1Title')}</h3>
              <p className="text-gray-400 leading-relaxed">{t('f1Desc')}</p>
            </div>
            {/* Devis */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl hover:bg-white/[0.07] transition group">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-6 text-2xl">📄</div>
              <h3 className="text-xl font-bold mb-3">{t('f2Title')}</h3>
              <p className="text-gray-400 leading-relaxed">{t('f2Desc')}</p>
            </div>
            {/* Tâches */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl hover:bg-white/[0.07] transition group">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6 text-2xl">⚡</div>
              <h3 className="text-xl font-bold mb-3">{t('f3Title')}</h3>
              <p className="text-gray-400 leading-relaxed">{t('f3Desc')}</p>
            </div>
            {/* Réunions */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl hover:bg-white/[0.07] transition group">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center mb-6 text-2xl">📅</div>
              <h3 className="text-xl font-bold mb-3">{t('f4Title')}</h3>
              <p className="text-gray-400 leading-relaxed">{t('f4Desc')}</p>
            </div>
            {/* Clients */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl hover:bg-white/[0.07] transition group">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center mb-6 text-2xl">👥</div>
              <h3 className="text-xl font-bold mb-3">{t('clientsTitle')}</h3>
              <p className="text-gray-400 leading-relaxed">{t('clientsDesc')}</p>
            </div>
            {/* Contrats */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl hover:bg-white/[0.07] transition group">
              <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center mb-6 text-2xl">📝</div>
              <h3 className="text-xl font-bold mb-3">{t('contractsTitle')}</h3>
              <p className="text-gray-400 leading-relaxed">{t('contractsDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Preuve Sociale */}
      <section className="py-24 px-6 bg-black border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:bg-white/[0.07] transition">
              <p className="text-gray-300 mb-6 text-lg italic">"{t('testi1')}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm">S</div>
                <div>
                  <p className="font-bold text-sm">{t('testi1Name')}</p>
                  <p className="text-xs text-gray-500">{t('testi1Role')}</p>
                </div>
              </div>
            </div>
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:bg-white/[0.07] transition">
              <p className="text-gray-300 mb-6 text-lg italic">"{t('testi2')}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center font-bold text-sm">T</div>
                <div>
                  <p className="font-bold text-sm">{t('testi2Name')}</p>
                  <p className="text-xs text-gray-500">{t('testi2Role')}</p>
                </div>
              </div>
            </div>
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:bg-white/[0.07] transition">
              <p className="text-gray-300 mb-6 text-lg italic">"{t('testi3')}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center font-bold text-sm">A</div>
                <div>
                  <p className="font-bold text-sm">{t('testi3Name')}</p>
                  <p className="text-xs text-gray-500">{t('testi3Role')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="border-t border-white/10 py-12 text-center text-gray-500 text-sm">
        <p>{t('footer')}</p>
      </footer>

    </div>
  )
}