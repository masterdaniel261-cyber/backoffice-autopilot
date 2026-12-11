import { NextResponse } from 'next/server'
import OpenAI from 'openai'

export async function POST(req: Request) {
  try {
    const { imageUrl } = await req.json()

    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    })

    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.8-27b', // Le modèle multimodal pour lire les images
      max_completion_tokens: 512,  // La limite basse pour éviter l'erreur 429
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Tu es un assistant comptable. Extrais les données de cette facture.
          Réponds UNIQUEMENT avec un objet JSON valide suivant ce schéma :
          {
            "vendor": "nom du fournisseur",
            "amount": nombre total,
            "currency": "code devise",
            "date": "date YYYY-MM-DD",
            "category": "software, travel, meals, office, marketing, contractor, ou other",
            "tax": nombre ou null,
            "confidence": note entre 0 et 1
          }`
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Voici ma facture. Extrais les données.' },
            { type: 'image_url', image_url: { url: imageUrl } }
          ]
        }
      ]
    })

    const result = JSON.parse(response.choices[0].message.content || '{}')
    return NextResponse.json(result)

  } catch (error: any) {
    console.error("Erreur API Groq:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}