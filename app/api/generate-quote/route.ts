import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json()

    // On lit la langue choisie par l'utilisateur
    const cookieStore = await cookies()
    const locale = cookieStore.get('NEXT_LOCALE')?.value || 'fr'
    const languageInstruction = locale === 'en' 
      ? 'Réponds en anglais. Les descriptions des lignes de devis doivent être en anglais.' 
      : 'Réponds en français. Les descriptions des lignes de devis doivent être en français.'

    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    })

    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.8-27b',
      max_completion_tokens: 800,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Tu es un expert en facturation freelance. ${languageInstruction}
          À partir de la description d'un projet, génère un devis détaillé.
          Réponds UNIQUEMENT avec un objet JSON valide suivant ce schéma :
          {
            "client_name": "Nom du client (déduit ou 'Client Inconnu')",
            "line_items": [
              { "description": "Nom de la prestation", "price": 500 }
            ],
            "currency": "EUR"
          }
          Sois réaliste sur les prix et découpe le projet en 2 à 4 lignes maximum.`
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const result = JSON.parse(response.choices[0].message.content || '{}')
    return NextResponse.json(result)

  } catch (error: any) {
    console.error("Erreur API Groq (Quote):", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}