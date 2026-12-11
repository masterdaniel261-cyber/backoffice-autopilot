'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function SubscriptionsPage() {
  const t = useTranslations('Subscriptions')
  const [subs, setSubs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Formulaire
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [cycle, setCycle] = useState('monthly')
  const [nextDate, setNextDate] = useState('')

  const fetchSubs = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('subscriptions').select('*').order('created_at', { ascending: false })
      if (data) setSubs(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchSubs()
  }, [])

  const addSub = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !amount) return

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('subscriptions')
        .insert([{ 
          name, 
          amount: parseFloat(amount), 
          billing_cycle: cycle,
          next_payment_date: nextDate || null,
          user_id: user.id 
        }])
        .select()

      if (data) {
        setSubs([data[0], ...subs])
        setName('')
        setAmount('')
        setNextDate('')
      }
    }
  }

  const deleteSub = async (id: number) => {
    if (!confirm(t('delete') + " ?")) return
    const supabase = createClient()
    const { error } = await supabase.from('subscriptions').delete().eq('id', id)
    if (!error) setSubs(subs.filter(s => s.id !== id))
  }

  const monthlyTotal = subs.reduce((total, sub) => {
    return total + (sub.billing_cycle === 'yearly' ? Number(sub.amount) / 12 : Number(sub.amount))
  }, 0)

  if (loading) return <div className="p-8 text-white">Chargement...</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Formulaire */}
        <div className="md:col-span-1">
          <form onSubmit={addSub} className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-4 sticky top-24">
            <h2 className="text-xl font-bold mb-2">{t('newSubscription')}</h2>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('name')}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('amount')}</label>
              <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('frequency')}</label>
              <select value={cycle} onChange={(e) => setCycle(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white">
                <option value="monthly">{t('monthly')}</option>
                <option value="yearly">{t('yearly')}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('nextPayment')}</label>
              <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
            </div>

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded font-bold transition">
              {t('add')}
            </button>
          </form>
        </div>

        {/* Liste */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex justify-between items-center mb-6">
            <div>
              <p className="text-sm text-gray-400">{t('monthlyTotal')}</p>
              <p className="text-2xl font-bold text-red-400">{monthlyTotal.toFixed(2)} € {t('perMonth')}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">{t('yearlyTotal')}</p>
              <p className="text-xl font-bold text-gray-300">{(monthlyTotal * 12).toFixed(2)} € {t('perYear')}</p>
            </div>
          </div>

          {subs.length === 0 ? (
            <p className="text-gray-500">{t('noSubscriptions')}</p>
          ) : (
            subs.map(sub => (
              <div key={sub.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{sub.name}</h3>
                  <p className="text-sm text-gray-400">
                    {sub.billing_cycle === 'monthly' ? t('monthly') : t('yearly')}
                    {sub.next_payment_date && ` • ${new Date(sub.next_payment_date).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-400">{Number(sub.amount).toFixed(2)} €</p>
                  <button onClick={() => deleteSub(sub.id)} className="text-xs text-gray-500 hover:text-red-400 mt-1">{t('delete')}</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}