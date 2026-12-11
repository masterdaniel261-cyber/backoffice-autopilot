'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations('Navigation')

  if (pathname === '/login' || pathname === '/auth/login' || pathname === '/auth/sign-up' || pathname === '/') {
    return null
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const changeLanguage = (newLocale: string) => {
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;
    window.location.reload();
  }

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <Link href="/dashboard" className="text-lg font-bold text-white whitespace-nowrap">
          Back-office
        </Link>
        <div className="flex gap-4 overflow-x-auto">
          <Link href="/dashboard" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('dashboard')}
          </Link>
          <Link href="/projects" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('projects')}
          </Link>
          <Link href="/meetings" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('meetings')}
          </Link>
          <Link href="/tasks" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('tasks')}
          </Link>
          <Link href="/quotes" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('quotes')}
          </Link>
          <Link href="/expenses" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('expenses')}
          </Link>
          <Link href="/subscriptions" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('subscriptions')}
          </Link>
          <Link href="/clients" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('clients')}
          </Link>
          <Link href="/time" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('time')}
          </Link>
          <Link href="/contracts" className="text-gray-300 hover:text-white transition text-sm font-medium whitespace-nowrap">
            {t('contracts')}
          </Link>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Link href="/upload" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition whitespace-nowrap">
          {t('add')}
        </Link>
        
        <div className="flex items-center gap-1 border border-gray-700 rounded px-1 py-1 bg-gray-800">
          <button 
            onClick={() => changeLanguage('fr')} 
            className="text-xs text-gray-300 hover:text-white px-1 transition"
            title="Français"
          >
            FR
          </button>
          <span className="text-gray-600 text-xs">|</span>
          <button 
            onClick={() => changeLanguage('en')} 
            className="text-xs text-gray-300 hover:text-white px-1 transition"
            title="English"
          >
            EN
          </button>
        </div>

        <button 
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-white transition whitespace-nowrap"
        >
          {t('logout')}
        </button>
      </div>
    </nav>
  )
}