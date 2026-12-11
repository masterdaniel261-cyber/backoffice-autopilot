'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation' // Pour rediriger l'utilisateur

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setError(null)
      setResult(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setResult(null)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) throw new Error("Vous devez être connecté.")

      // 1. Upload de l'image sur Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${user.id}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('invoices')
        .upload(filePath, file)

      if (uploadError) throw new Error("Erreur d'upload : " + uploadError.message)

      // 2. Générer le lien sécurisé
      const { data: signedData, error: signedError } = await supabase.storage
        .from('invoices')
        .createSignedUrl(filePath, 60)

      if (signedError) throw new Error("Erreur de lien : " + signedError.message)

      // 3. Appel à l'API IA (Groq)
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: signedData.signedUrl })
      })
      
      const textData = await response.text();
      if (!textData) throw new Error("Le serveur n'a pas répondu.")
      
      const data = JSON.parse(textData)
      if (!response.ok) throw new Error(data.error || "Erreur lors de l'analyse")

      setResult(data)

      // 4. SAUVEGARDE DANS LA BASE DE DONNÉES
      const { error: dbError } = await supabase
        .from('expenses')
        .insert({
          user_id: user.id,
          vendor: data.vendor,
          amount: data.amount,
          currency: data.currency,
          date: data.date,
          category: data.category,
          tax: data.tax,
          confidence: data.confidence,
          file_url: filePath
        })

      if (dbError) throw new Error("Erreur de sauvegarde : " + dbError.message)

      // Optionnel : Rediriger vers une future page d'historique après 2 secondes
      // setTimeout(() => router.push('/'), 2000)

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto text-white">
      <h1 className="text-2xl font-bold mb-6">Ajouter une facture</h1>
      
      <div className="border-2 border-dashed border-gray-600 p-8 rounded-lg text-center mb-4">
        <input type="file" accept="image/*" onChange={handleFileChange} className="mb-4 text-sm" />
        <p className="text-gray-400">Sélectionnez une image (JPG, PNG).</p>
      </div>

      <button onClick={handleUpload} disabled={!file || loading} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:bg-gray-600 transition">
        {loading ? 'Analyse en cours...' : 'Analyser la facture'}
      </button>

      {error && (
        <div className="mt-6 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
          <p className="font-bold">Erreur :</p>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-8 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <h2 className="font-bold mb-2 text-green-400">✅ Facture enregistrée avec succès !</h2>
          <p className="text-sm text-gray-300 mb-4">Voici ce que l'IA a sauvegardé dans votre base de données :</p>
          <pre className="text-sm bg-black p-4 rounded overflow-auto text-green-300">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}