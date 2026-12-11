'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'

export default function QuotesPage() {
  const t = useTranslations('QuotesList')
  const router = useRouter()
  const [quotes, setQuotes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Formulaire
  const [clientName, setClientName] = useState('')
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  
  // Prévisualisation générée
  const [preview, setPreview] = useState<any>(null)

  const fetchQuotes = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('quotes').select('*').order('created_at', { ascending: false })
      if (data) setQuotes(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchQuotes()
  }, [])

  const generateQuote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return
    setIsGenerating(true)

    try {
      const res = await fetch('/api/generate-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `Client: ${clientName}. Projet: ${prompt}` })
      })
      const data = await res.json()
      if (res.ok) {
        setPreview({
          ...data,
          client_name: clientName || data.client_name,
          total_amount: data.line_items.reduce((sum: number, item: any) => sum + item.price, 0)
        })
      }
    } catch (err) {
      alert("Error generating quote.")
    } finally {
      setIsGenerating(false)
    }
  }

  const saveQuote = async () => {
    if (!preview) return
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from('quotes')
        .insert([{ 
          client_name: preview.client_name, 
          line_items: preview.line_items,
          total_amount: preview.total_amount,
          currency: preview.currency,
          description: prompt,
          user_id: user.id 
        }])
        .select()

      if (data) {
        setQuotes([data[0], ...quotes])
        setPreview(null)
        setClientName('')
        setPrompt('')
      }
    }
  }

  const updateStatus = async (id: number, status: string) => {
    const supabase = createClient()
    setQuotes(quotes.map(q => q.id === id ? { ...q, status } : q))
    await supabase.from('quotes').update({ status }).eq('id', id)
  }

  const deleteQuote = async (id: number) => {
    if (!confirm(t('confirmDelete'))) return
    const supabase = createClient()
    await supabase.from('quotes').delete().eq('id', id)
    setQuotes(quotes.filter(q => q.id !== id))
  }

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-gray-400">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Formulaire de création */}
        <div className="md:col-span-1">
          <form onSubmit={generateQuote} className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-4 sticky top-24">
            <h2 className="text-xl font-bold mb-2">{t('newQuote')}</h2>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('clientName')}</label>
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder={t('clientPlaceholder')} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('projectDesc')}</label>
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={t('projectPlaceholder')} className="w-full h-32 bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
            </div>

            <button type="submit" disabled={isGenerating} className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded font-bold transition disabled:bg-gray-600">
              {isGenerating ? t('generating') : t('generate')}
            </button>
          </form>
        </div>

        {/* Liste et Prévisualisation */}
        <div className="md:col-span-2 space-y-4">
          
          {preview && (
            <div className="bg-gray-800 p-6 rounded-lg border border-blue-500 shadow-lg shadow-blue-900/20 mb-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-blue-400">{t('previewFor')} {preview.client_name}</h3>
                <span className="text-lg font-bold">{preview.total_amount.toFixed(2)} {preview.currency}</span>
              </div>
              <div className="space-y-2 mb-6">
                {preview.line_items.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-sm border-b border-gray-700 pb-2">
                    <span className="text-gray-300">{item.description}</span>
                    <span className="font-medium">{item.price} {preview.currency}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setPreview(null)} className="px-4 py-2 text-gray-400 hover:text-white">{t('cancel')}</button>
                <button onClick={saveQuote} className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded font-bold">{t('save')}</button>
              </div>
            </div>
          )}

          {quotes.length === 0 && !preview ? (
            <p className="text-gray-500">{t('noQuotes')}</p>
          ) : (
            quotes.map(quote => (
              <div key={quote.id} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold">{quote.client_name}</h3>
                    <p className="text-sm text-gray-400">{new Date(quote.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-400">{Number(quote.total_amount).toFixed(2)} {quote.currency}</p>
                    <div className="flex gap-2 mt-2 justify-end">
                      <select 
                        value={quote.status}
                        onChange={(e) => updateStatus(quote.id, e.target.value)}
                        className="text-xs font-bold px-2 py-1 rounded cursor-pointer bg-gray-700 text-gray-300"
                      >
                        <option value="draft">{t('statusDraft')}</option>
                        <option value="sent">{t('statusSent')}</option>
                        <option value="accepted">{t('statusAccepted')}</option>
                        <option value="rejected">{t('statusRejected')}</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 space-y-1">
                  {quote.line_items?.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-xs text-gray-400">
                      <span>{item.description}</span>
                      <span>{item.price} {quote.currency}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-end gap-4 items-center">
                  <button 
                    onClick={() => router.push(`/quotes/${quote.id}`)}
                    className="text-blue-400 hover:text-blue-300 text-sm font-semibold"
                  >
                    {t('view')}
                  </button>
                  <button onClick={() => deleteQuote(quote.id)} className="text-red-400 hover:text-red-300 text-sm">{t('delete')}</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}