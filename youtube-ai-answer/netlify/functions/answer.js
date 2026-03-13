import OpenAI from "openai"
import { YoutubeTranscript } from "youtube-transcript"

export async function handler(event) {

  const { url, questions } = JSON.parse(event.body)

  const videoId = url.split("v=")[1]?.split("&")[0]

  try {

    const transcriptData = await YoutubeTranscript.fetchTranscript(videoId)

    const transcript = transcriptData.map(x => x.text).join(" ")

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Use the transcript below to answer the questions.

Answer each question in ONE short sentence.

Transcript:
${transcript}

Questions:
${questions}`
        }
      ]
    })

    return {
      statusCode: 200,
      body: JSON.stringify({
        result: completion.choices[0].message.content
      })
    }

  } catch (err) {

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: err.message
      })
    }

  }
}