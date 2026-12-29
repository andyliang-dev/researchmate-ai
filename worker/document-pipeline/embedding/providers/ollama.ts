
import type {
  EmbeddingProvider,
  EmbeddingTask,
} from '../embedding'

const OLLAMA_URL = 'http://localhost:11434/api/embed'
const MODEL = 'nomic-embed-text:v1.5'

interface OllamaEmbeddingResponse {
  model: string
  embeddings: number[][]
}

export class OllamaEmbeddingProvider implements EmbeddingProvider {
  async embed(
    texts: string[],
    task: EmbeddingTask,
  ): Promise<number[][]> {
    if (texts.length === 0) {
      return []
    }

    const input = texts.map(
      text => `${task}: ${text}`,
    )

    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        input,
        truncate: false,
      }),
    })

    if (!response.ok) {
      throw new Error(
        `Ollama embedding request failed: ${response.status} ${response.statusText}`,
      )
    }

    const result = await response.json() as OllamaEmbeddingResponse

    if (!Array.isArray(result.embeddings)) {
      throw new Error('Ollama returned an invalid embedding response.')
    }

    return result.embeddings
  }
}
