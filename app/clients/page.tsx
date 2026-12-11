'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function ClientsPage() {
  const t = useTranslations('Clients')
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Formulaire
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')

  const fetchClients = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('clients').select('*').order('created_at', { ascending: false })
      if (data) setClients(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchClients()
  }, [])

  const addClient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('clients')
        .insert([{ name, company, email, phone, notes, user_id: user.id }])
        .select()

      if (data) {
        setClients([data[0], ...clients])
        setName(''); setCompany(''); setEmail(''); setPhone(''); setNotes('')
        setIsModalOpen(false)
      }
    }
  }

  const deleteClient = async (id: number) => {
    if (!confirm(t('confirmDelete'))) return
    const supabase = createClient()
    const { error } = await supabase.from('clients').delete().eq('id', id)
    if (!error) setClients(clients.filter(c => c.id !== id))
  }

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-gray-400">{t('subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-bold transition"
        >
          {t('addClient')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.length === 0 ? (
          <p className="text-gray-500 col-span-3 text-center py-12">{t('noClients')}</p>
        ) : (
          clients.map(client => (
            <div key={client.id} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold">{client.name}</h3>
                <button onClick={() => deleteClient(client.id)} className="text-red-400 hover:text-red-300 text-sm">{t('delete')}</button>
              </div>
              {client.company && <p className="text-sm text-gray-400 mb-4">{client.company}</p>}
              
              <div className="space-y-1 text-sm text-gray-300">
                {client.email && <p>📧 {client.email}</p>}
                {client.phone && <p>📞 {client.phone}</p>}
              </div>
              
              {client.notes && (
                <div className="mt-4 p-3 bg-gray-900 rounded text-xs text-gray-400">
                  {client.notes}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* MODAL D'AJOUT */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-600 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">{t('addClient')}</h2>
            <form onSubmit={addClient} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('name')}</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('company')}</label>
                <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('email')}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('phone')}</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('notes')}</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full h-20 bg-gray-900 border border-gray-700 rounded p-2 text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white">{t('cancel')}</button>
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded font-bold">{t('add')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}