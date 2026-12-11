'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'

export default function ExpensesPage() {
  const t = useTranslations('Expenses')
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const fetchExpenses = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        setExpenses(data)
      }
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchExpenses()
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm(t('confirmDelete'))) return

    const supabase = createClient()
    const { error } = await supabase.from('expenses').delete().eq('id', id)

    if (!error) {
      setExpenses(expenses.filter((exp) => exp.id !== id))
    } else {
      alert("Error deleting.")
    }
  }

  const total = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0)

  if (loading) return <div className="p-8 text-white">{t('loading')}</div>

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <div className="flex gap-4">
          <Link href="/upload" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm transition">
            {t('addInvoice')}
          </Link>
        </div>
      </div>

      {expenses.length === 0 ? (
        <div className="text-center p-12 bg-gray-800 rounded-lg border border-gray-700">
          <p className="text-gray-400 mb-4">{t('noInvoices')}</p>
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900 border-b border-gray-700 text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">{t('date')}</th>
                <th className="px-6 py-4 font-medium">{t('vendor')}</th>
                <th className="px-6 py-4 font-medium">{t('category')}</th>
                <th className="px-6 py-4 font-medium text-right">{t('amount')}</th>
                <th className="px-6 py-4 font-medium text-center">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap">{expense.date}</td>
                  <td className="px-6 py-4 font-medium">{expense.vendor}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-700 rounded text-xs uppercase">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-green-400">
                    {Number(expense.amount).toFixed(2)} {expense.currency}
                  </td>
                  <td className="px-6 py-4 text-center space-x-4">
                    <button 
                      onClick={() => router.push(`/expenses/edit/${expense.id}`)}
                      className="text-blue-400 hover:text-blue-300 text-xs font-semibold"
                    >
                      {t('edit')}
                    </button>
                    <button 
                      onClick={() => handleDelete(expense.id)}
                      className="text-red-400 hover:text-red-300 text-xs font-semibold"
                    >
                      {t('delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-900 border-t border-gray-700">
              <tr>
                <td colSpan={3} className="px-6 py-4 font-bold text-right">{t('total')} :</td>
                <td className="px-6 py-4 text-right font-bold text-green-400 text-lg">
                  {total.toFixed(2)} {expenses[0]?.currency || 'EUR'}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}