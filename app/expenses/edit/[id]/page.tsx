'use client'

import { Suspense, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

function EditExpenseContent() {
  const t = useTranslations('Expenses')
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    vendor: '',
    amount: '',
    currency: '',
    date: '',
    category: '',
    tax: ''
  })

  useEffect(() => {
    const fetchExpense = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('expenses')
        .select('*')
        .eq('id', id)
        .single()

      if (data) {
        setFormData({
          vendor: data.vendor || '',
          amount: data.amount || '',
          currency: data.currency || '',
          date: data.date || '',
          category: data.category || '',
          tax: data.tax || ''
        })
      }
      setLoading(false)
    }
    fetchExpense()
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const supabase = createClient()
    const { error } = await supabase
      .from('expenses')
      .update({
        vendor: formData.vendor,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        date: formData.date,
        category: formData.category,
        tax: formData.tax ? parseFloat(formData.tax) : null
      })
      .eq('id', id)

    setSaving(false)

    if (error) {
      alert("Error saving: " + error.message)
    } else {
      router.push('/expenses')
    }
  }

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-2xl mx-auto text-white">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-white">&larr; {t('edit')}</button>
        <h1 className="text-2xl font-bold">{t('edit')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('vendor')}</label>
            <input type="text" name="vendor" value={formData.vendor} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('amount')}</label>
            <input type="number" step="0.01" name="amount" value={formData.amount} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Devise / Currency</label>
            <input type="text" name="currency" value={formData.currency} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('date')}</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" required />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('category')}</label>
            <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white">
              <option value="software">Software</option>
              <option value="travel">Travel</option>
              <option value="meals">Meals</option>
              <option value="office">Office</option>
              <option value="marketing">Marketing</option>
              <option value="contractor">Contractor</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Taxe / Tax</label>
            <input type="number" step="0.01" name="tax" value={formData.tax} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-white" />
          </div>
        </div>
        
        <div className="flex justify-end pt-4">
          <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded font-bold transition disabled:bg-gray-600">
            {saving ? 'Saving...' : t('edit')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function EditExpensePage() {
  return (
    <Suspense fallback={<div className="p-8 text-white">Loading...</div>}>
      <EditExpenseContent />
    </Suspense>
  )
}