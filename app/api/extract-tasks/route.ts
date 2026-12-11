import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    // On lit la langue choisie par l'utilisateur
    const cookieStore = await cookies()
    const locale = cookieStore.get('NEXT_LOCALE')?.value || 'fr'
    const languageInstruction = locale === 'en' 
      ? 'Réponds en anglais. Les tâches doivent être en anglais.' 
      : 'Réponds en français. Les tâches doivent être en français.'

    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    })

    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.8-27b',
      max_completion_tokens: 512,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Tu es un assistant de productivité. Ton rôle est d'extraire les tâches à faire à partir d'un texte (notes de réunion, email, etc.).
          ${languageInstruction}
          Réponds UNIQUEMENT avec un objet JSON valide suivant ce schéma :
          {
            "tasks": ["Tâche 1", "Tâche 2", "Tâche 3"]
          }
          Sois concis. Chaque tâche doit commencer par un verbe d'action (ex: "Envoyer le devis à Marc").`
        },
        {
          role: 'user',
          content: text
        }
      ]
    })

    const result = JSON.parse(response.choices[0].message.content || '{"tasks": []}')
    return NextResponse.json(result)

  } catch (error: any) {
    console.error("Erreur API Groq (Tasks):", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}