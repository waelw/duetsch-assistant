import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!
})

export async function generateStructuredPrompt<T>(systemPrompt: string, word: string) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: word }
    ],
    temperature: 0
  })

  try {
    const parsed = {
      message: 'Success',
      success: true as const,
      ...JSON.parse(completion.choices[0].message.content || '')
    }
    return parsed as T
  } catch (e) {
    if (e instanceof Error) return { message: e.message, success: false as const, error: 'AI_ERROR' as const }
  }
}
