'use client'

import { Suspense, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

function QuoteDetailContent() {
  const t = useTranslations('Quotes')
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [quote, setQuote] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  // États pour les informations de l'entreprise
  const [companyName, setCompanyName] = useState('')
  const [companyAddress, setCompanyAddress] = useState('')
  const [companyCity, setCompanyCity] = useState('')
  const [companyEmail, setCompanyEmail] = useState('')
  
  const [editedItems, setEditedItems] = useState<any[]>([])
  const [editedTotal, setEditedTotal] = useState(0)

  useEffect(() => {
    const fetchQuote = async () => {
      const supabase = createClient()
      const { data } = await supabase.from('quotes').select('*').eq('id', id).single()
      if (data) {
        setQuote(data)
        setEditedItems(data.line_items || [])
        setEditedTotal(Number(data.total_amount))
        
        // On charge les infos de l'entreprise (ou on met des valeurs par défaut)
        setCompanyName(data.company_name || t('yourCompany'))
        setCompanyAddress(data.company_address || '123 Rue de la Paix')
        setCompanyCity(data.company_city || '75000 Paris, France')
        setCompanyEmail(data.company_email || 'contact@entreprise.com')
        
        if (data.logo_url) {
          const { data: signedData } = await supabase.storage
            .from('logos')
            .createSignedUrl(data.logo_url, 3600)
          if (signedData) setLogoUrl(signedData.signedUrl)
        }
      }
      setLoading(false)
    }
    fetchQuote()
  }, [id, t])

  const handlePrint = () => window.print()

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    setIsUploading(true)
    const file = e.target.files[0]
    const supabase = createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${Math.random()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('logos')
      .upload(fileName, file, { upsert: true })

    if (uploadError) {
      alert("Erreur d'upload du logo : " + uploadError.message)
      setIsUploading(false)
      return
    }

    const { error: dbError } = await supabase
      .from('quotes')
      .update({ logo_url: fileName })
      .eq('id', id)

    if (!dbError) {
      const { data: signedData } = await supabase.storage
        .from('logos')
        .createSignedUrl(fileName, 3600)
      
      if (signedData) {
        setLogoUrl(signedData.signedUrl)
        setQuote({ ...quote, logo_url: fileName })
      }
    }
    setIsUploading(false)
  }

  const updateItemPrice = (index: number, newPrice: number) => {
    const newItems = [...editedItems]
    newItems[index].price = newPrice
    setEditedItems(newItems)
    const newTotal = newItems.reduce((sum, item) => sum + Number(item.price), 0)
    setEditedTotal(newTotal)
  }

  const saveChanges = async () => {
    const supabase = createClient()
    const { error } = await supabase
      .from('quotes')
      .update({ 
        line_items: editedItems, 
        total_amount: editedTotal,
        company_name: companyName,
        company_address: companyAddress,
        company_city: companyCity,
        company_email: companyEmail
      })
      .eq('id', id)

    if (!error) {
      setQuote({ 
        ...quote, 
        line_items: editedItems, 
        total_amount: editedTotal, 
        company_name: companyName,
        company_address: companyAddress,
        company_city: companyCity,
        company_email: companyEmail
      })
      setIsEditing(false)
    } else {
      alert("Error saving.")
    }
  }

  if (loading) return <div className="p-8 text-white bg-black min-h-screen">{t('loading')}</div>
  if (!quote) return <div className="p-8 text-white bg-black min-h-screen">{t('notFound')}</div>

  return (
    <div className="min-h-screen bg-gray-100 text-black p-8 flex justify-center">
      <div className="bg-white w-full max-w-3xl p-10 shadow-lg h-fit print:shadow-none print:p-0 print:max-w-none">
        
        <div className="flex justify-between items-start mb-12 border-b pb-8">
          <div className="flex gap-4 items-start">
            {/* Logo */}
            <div className="relative group">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-24 h-24 object-contain rounded border border-gray-200" />
              ) : (
                <div className="w-24 h-24 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs text-center border-2 border-dashed border-gray-300 print:hidden">
                  Votre<br/>Logo
                </div>
              )}
              <label className="absolute inset-0 bg-black/50 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition print:hidden rounded">
                {isUploading ? '...' : 'Changer'}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>

            <div>
              {/* Nom de l'entreprise (modifiable) */}
              {isEditing ? (
                <input 
                  type="text" 
                  value={companyName} 
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="text-3xl font-bold text-blue-600 mb-2 border border-blue-300 rounded px-2 py-1 w-full"
                />
              ) : (
                <h1 className="text-3xl font-bold text-blue-600 mb-2">{companyName}</h1>
              )}
              
              {/* Coordonnées de l'entreprise (modifiables) */}
              {isEditing ? (
                <div className="space-y-1 text-sm">
                  <input type="text" value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1" placeholder="Adresse" />
                  <input type="text" value={companyCity} onChange={(e) => setCompanyCity(e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1" placeholder="Ville, Code Postal" />
                  <input type="email" value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1" placeholder="Email" />
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  {companyAddress}<br />
                  {companyCity}<br />
                  {companyEmail}
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold mb-2">{t('title')}</h2>
            <p className="text-sm text-gray-500">N° {String(quote.id).padStart(4, '0')}<br />Date : {new Date(quote.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mb-12">
          <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">{t('recipient')}</p>
          <h3 className="text-xl font-bold">{quote.client_name}</h3>
        </div>

        <table className="w-full mb-12">
          <thead>
            <tr className="border-b-2 border-gray-200 text-left text-sm text-gray-500">
              <th className="pb-2">{t('description')}</th>
              <th className="pb-2 text-right w-32">{t('unitPrice')}</th>
            </tr>
          </thead>
          <tbody>
            {editedItems.map((item, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="py-4 text-gray-800">{item.description}</td>
                <td className="py-4 text-right font-medium">
                  {isEditing ? (
                    <input 
                      type="number" 
                      value={item.price}
                      onChange={(e) => updateItemPrice(i, parseFloat(e.target.value) || 0)}
                      className="w-28 text-right border border-gray-300 rounded px-2 py-1 text-lg font-bold focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    <span>{Number(item.price).toFixed(2)} {quote.currency}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mb-12">
          <div className="w-1/2">
            <div className="flex justify-between py-2 border-t-2 border-gray-800">
              <span className="font-bold text-lg">{t('total')}</span>
              <span className="font-bold text-lg">{Number(editedTotal).toFixed(2)} {quote.currency}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-right">{t('vatText')}</p>
          </div>
        </div>

        <div className="text-sm text-gray-500 border-t pt-8">
          <p>{t('thankYou')}</p>
        </div>
      </div>

      <div className="fixed bottom-8 right-8 flex gap-4 print:hidden">
        <button onClick={() => router.back()} className="bg-gray-800 text-white px-6 py-3 rounded shadow hover:bg-gray-700 font-medium">{t('back')}</button>
        
        {isEditing ? (
          <>
            <button onClick={() => setIsEditing(false)} className="bg-gray-600 text-white px-6 py-3 rounded shadow hover:bg-gray-500 font-medium">{t('cancel')}</button>
            <button onClick={saveChanges} className="bg-green-600 text-white px-6 py-3 rounded shadow hover:bg-green-700 font-bold">{t('save')}</button>
          </>
        ) : (
          <>
            <button onClick={() => setIsEditing(true)} className="bg-yellow-600 text-white px-6 py-3 rounded shadow hover:bg-yellow-700 font-bold">{t('edit')}</button>
            <button onClick={handlePrint} className="bg-blue-600 text-white px-6 py-3 rounded shadow hover:bg-blue-700 font-bold">{t('downloadPdf')}</button>
          </>
        )}
      </div>
    </div>
  )
}

export default function QuoteDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-white bg-black min-h-screen">Loading...</div>}>
      <QuoteDetailContent />
    </Suspense>
  )
}