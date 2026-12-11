'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

export default function ContractsPage() {
  const t = useTranslations('Contracts')
  const [contracts, setContracts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  
  const [clientName, setClientName] = useState('')
  const [projectDesc, setProjectDesc] = useState('')
  const [preview, setPreview] = useState<string | null>(null)

  const fetchContracts = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('contracts').select('*').order('created_at', { ascending: false })
      if (data) setContracts(data)
    }
    setLoading(false)
  }

  useEffect(() => { fetchContracts() }, [])

  const generateContract = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientName || !projectDesc) return
    setIsGenerating(true)
    try {
      const res = await fetch('/api/generate-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientName, projectDescription: projectDesc })
      })
      const data = await res.json()
      if (res.ok) setPreview(data.contract_text)
    } catch (err) {
      alert("Error")
    } finally {
      setIsGenerating(false)
    }
  }

  const saveContract = async () => {
    if (!preview) return
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('contracts').insert([{ 
        client_name: clientName, project_description: projectDesc, generated_text: preview, user_id: user.id 
      }]).select()
      if (data) {
        setContracts([data[0], ...contracts])
        setPreview(null); setClientName(''); setProjectDesc('')
      }
    }
  }

  const deleteContract = async (id: number) => {
    if (!confirm(t('delete') + " ?")) return
    const supabase = createClient()
    await supabase.from('contracts').delete().eq('id', id)
    setContracts(contracts.filter(c => c.id !== id))
  }

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <form onSubmit={generateContract} className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-4 sticky top-24">
            <h2 className="text-xl font-bold mb-2">{t('newContract')}</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('clientName')}</label>
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder={t('clientNamePlaceholder')} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('missionDesc')}</label>
              <textarea value={projectDesc} onChange={(e) => setProjectDesc(e.target.value)} placeholder={t('missionDescPlaceholder')} className="w-full h-32 bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>
            <button type="submit" disabled={isGenerating} className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded font-bold transition disabled:bg-gray-600">
              {isGenerating ? t('generating') : t('generate')}
            </button>
          </form>
        </div>

        <div className="md:col-span-2 space-y-4">
          {preview && (
            <div className="bg-gray-800 p-6 rounded-lg border border-blue-500 shadow-lg mb-6">
              <h3 className="text-xl font-bold text-blue-400 mb-4">{t('preview')}</h3>
              <div className="bg-gray-900 p-4 rounded text-sm text-gray-300 whitespace-pre-wrap h-96 overflow-y-auto mb-4 font-mono">
                {preview}
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setPreview(null)} className="px-4 py-2 text-gray-400 hover:text-white">{t('cancel')}</button>
                <button onClick={saveContract} className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded font-bold">{t('save')}</button>
              </div>
            </div>
          )}

          {contracts.map(contract => (
            <div key={contract.id} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold">{contract.client_name}</h3>
                  <p className="text-sm text-gray-400">{new Date(contract.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-4 items-center">
                  <Link href={`/contracts/${contract.id}`} className="text-blue-400 hover:text-blue-300 text-sm font-semibold">
                    {t('view')}
                  </Link>
                  <button onClick={() => deleteContract(contract.id)} className="text-red-400 hover:text-red-300 text-sm">{t('delete')}</button>
                </div>
              </div>
              <p className="text-sm text-gray-400 line-clamp-2">{contract.project_description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}