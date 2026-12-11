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
      ? 'Résume les notes en anglais.' 
      : 'Résume les notes en français.'

    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    })

    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.8-27b',
      max_completion_tokens: 800,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Tu es un assistant exécutif. ${languageInstruction}
          Résume les notes de réunion suivantes de manière claire et professionnelle.
          Réponds UNIQUEMENT avec un objet JSON valide suivant ce schéma :
          {
            "summary": "Le résumé de la réunion en 3-4 phrases maximum, avec les décisions prises et les points bloquants."
          }`
        },
        {
          role: 'user',
          content: text
        }
      ]
    })

    const result = JSON.parse(response.choices[0].message.content || '{"summary": ""}')
    return NextResponse.json(result)

  } catch (error: any) {
    console.error("Erreur API Groq (Summary):", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}