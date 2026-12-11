'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

export default function DashboardPage() {
  const t = useTranslations('Dashboard')
  const [stats, setStats] = useState({
    pendingTasks: 0,
    quotesAmount: 0,
    expensesAmount: 0,
    meetingsCount: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { count: tasksCount } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .in('status', ['todo', 'in_progress'])

        const { data: quotes } = await supabase.from('quotes').select('total_amount')
        const quotesTotal = quotes?.reduce((sum, q) => sum + Number(q.total_amount), 0) || 0

        const { data: expenses } = await supabase.from('expenses').select('amount')
        const expensesTotal = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0

        const { count: meetingsCount } = await supabase
          .from('meetings')
          .select('*', { count: 'exact', head: true })

        setStats({
          pendingTasks: tasksCount || 0,
          quotesAmount: quotesTotal,
          expensesAmount: expensesTotal,
          meetingsCount: meetingsCount || 0
        })
      }
      setLoading(false)
    }
    fetchStats()
  }, [])

  if (loading) return <div className="p-8 text-white">{t('loading') || 'Chargement...'}</div>

  return (
    <div className="p-8 max-w-6xl mx-auto text-white">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('welcome')}</p>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">{t('activeTasks')}</p>
          <p className="text-3xl font-bold text-blue-400">{stats.pendingTasks}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">{t('totalQuotes')}</p>
          <p className="text-3xl font-bold text-purple-400">{stats.quotesAmount.toFixed(0)} €</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">{t('totalExpenses')}</p>
          <p className="text-3xl font-bold text-red-400">{stats.expensesAmount.toFixed(0)} €</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <p className="text-sm text-gray-400 mb-1">{t('archivedMeetings')}</p>
          <p className="text-3xl font-bold text-green-400">{stats.meetingsCount}</p>
        </div>
      </div>

      {/* Accès rapides */}
      <h2 className="text-xl font-bold mb-4">{t('quickAccess')}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/projects" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-orange-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-orange-400">{t('projectsTitle')}</h3>
          <p className="text-sm text-gray-400">{t('projectsDesc')}</p>
        </Link>
        <Link href="/meetings" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-blue-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-blue-400">{t('meetings')}</h3>
          <p className="text-sm text-gray-400">{t('meetingsDesc')}</p>
        </Link>
        <Link href="/tasks" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-purple-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-purple-400">{t('tasks')}</h3>
          <p className="text-sm text-gray-400">{t('tasksDesc')}</p>
        </Link>
        <Link href="/quotes" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-green-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-green-400">{t('quotes')}</h3>
          <p className="text-sm text-gray-400">{t('quotesDesc')}</p>
        </Link>
        <Link href="/expenses" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-red-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-red-400">{t('expenses')}</h3>
          <p className="text-sm text-gray-400">{t('expensesDesc')}</p>
        </Link>
        <Link href="/subscriptions" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-red-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-red-400">{t('subscriptions')}</h3>
          <p className="text-sm text-gray-400">{t('subscriptionsDesc')}</p>
        </Link>
        <Link href="/clients" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-cyan-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-cyan-400">{t('clients')}</h3>
          <p className="text-sm text-gray-400">{t('clientsDesc')}</p>
        </Link>
        <Link href="/time" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-pink-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-pink-400">{t('time')}</h3>
          <p className="text-sm text-gray-400">{t('timeDesc')}</p>
        </Link>
        <Link href="/contracts" className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-yellow-500 transition group">
          <h3 className="font-bold text-lg mb-2 group-hover:text-yellow-400">{t('contracts')}</h3>
          <p className="text-sm text-gray-400">{t('contractsDesc')}</p>
        </Link>
      </div>
    </div>
  )
}