import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { clientName, projectDescription } = await req.json()
    
    // On lit la langue choisie par l'utilisateur
    const cookieStore = await cookies()
    const locale = cookieStore.get('NEXT_LOCALE')?.value || 'fr'
    const languageInstruction = locale === 'en' 
      ? 'Rédige le contrat en anglais.' 
      : 'Rédige le contrat en français.'

    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    })

    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.8-27b',
      max_completion_tokens: 2000,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Tu es un juriste expert en droit des affaires. ${languageInstruction}
          Le contrat doit inclure : Objet, Durée, Prix et modalités de paiement, Obligations des parties, Confidentialité, et Résiliation.
          Réponds UNIQUEMENT avec un objet JSON valide suivant ce schéma :
          {
            "contract_text": "Le texte complet du contrat formaté avec des sauts de ligne (\\n)"
          }`
        },
        {
          role: 'user',
          content: `Client: ${clientName}. Description du projet: ${projectDescription}`
        }
      ]
    })

    const result = JSON.parse(response.choices[0].message.content || '{"contract_text": ""}')
    return NextResponse.json(result)

  } catch (error: any) {
    console.error("Erreur API Groq (Contract):", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}