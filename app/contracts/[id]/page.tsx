'use client'

import { Suspense, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

function ContractDetailContent() {
  const t = useTranslations('Contracts')
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [contract, setContract] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  // États pour les informations de l'entreprise
  const [companyName, setCompanyName] = useState('')
  const [companyAddress, setCompanyAddress] = useState('')
  const [companyCity, setCompanyCity] = useState('')
  const [companyEmail, setCompanyEmail] = useState('')
  const [editedText, setEditedText] = useState('')

  useEffect(() => {
    const fetchContract = async () => {
      const supabase = createClient()
      const { data } = await supabase.from('contracts').select('*').eq('id', id).single()
      if (data) {
        setContract(data)
        setEditedText(data.generated_text)
        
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
    fetchContract()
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
      .from('contracts')
      .update({ logo_url: fileName })
      .eq('id', id)

    if (!dbError) {
      const { data: signedData } = await supabase.storage
        .from('logos')
        .createSignedUrl(fileName, 3600)
      
      if (signedData) {
        setLogoUrl(signedData.signedUrl)
        setContract({ ...contract, logo_url: fileName })
      }
    }
    setIsUploading(false)
  }

  const saveChanges = async () => {
    const supabase = createClient()
    const { error } = await supabase
      .from('contracts')
      .update({ 
        generated_text: editedText,
        company_name: companyName,
        company_address: companyAddress,
        company_city: companyCity,
        company_email: companyEmail
      })
      .eq('id', id)

    if (!error) {
      setContract({ 
        ...contract, 
        generated_text: editedText,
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
  if (!contract) return <div className="p-8 text-white bg-black min-h-screen">{t('notFound')}</div>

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
              
              {/* Coordonnées (modifiables) */}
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
            <h2 className="text-2xl font-bold mb-2">{t('contractTitle')}</h2>
            <p className="text-sm text-gray-500">N° {String(contract.id).padStart(4, '0')}<br />Date : {new Date(contract.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mb-12">
          <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">{t('clientLabel')}</p>
          <h3 className="text-xl font-bold">{contract.client_name}</h3>
        </div>

        {isEditing ? (
          <textarea 
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="w-full h-96 p-4 border border-gray-300 rounded text-sm text-gray-800 font-mono focus:outline-none focus:border-blue-500"
          />
        ) : (
          <div className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed mb-12 font-mono">
            {contract.generated_text}
          </div>
        )}

        <div className="text-sm text-gray-500 border-t pt-8 mt-12">
          <p className="mb-4">{t('madeAt')} {new Date(contract.created_at).toLocaleDateString()}</p>
          <div className="flex justify-between mt-12">
            <p>{t('signatureProvider')}</p>
            <p>{t('signatureClient')}</p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-8 right-8 flex gap-4 print:hidden">
        <button onClick={() => router.back()} className="bg-gray-800 text-white px-6 py-3 rounded shadow hover:bg-gray-700 font-medium">{t('back')}</button>
        
        {isEditing ? (
          <>
            <button onClick={() => setIsEditing(false)} className="bg-gray-600 text-white px-6 py-3 rounded shadow hover:bg-gray-500 font-medium">{t('cancel')}</button>
            <button onClick={saveChanges} className="bg-green-600 text-white px-6 py-3 rounded shadow hover:bg-green-700 font-bold">{t('saveChanges')}</button>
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

export default function ContractDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-white bg-black min-h-screen">Loading...</div>}>
      <ContractDetailContent />
    </Suspense>
  )
}