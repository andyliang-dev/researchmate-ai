
import type {
  EmbeddingProvider,
  EmbeddingTask,
} from '../embedding'

import type { WorkersAI } from '../../../lib/supabase'

const MODEL = '@cf/baai/bge-base-en-v1.5'
const EMBEDDING_DIMENSIONS = 768
const BATCH_SIZE = 32

interface CloudflareEmbeddingResponse {
  shape: number[]
  data: number[][]
}

export class CloudflareEmbeddingProvider
  implements EmbeddingProvider {

  constructor(private readonly ai: WorkersAI) {}

  async embed(
    texts: string[],
    _task: EmbeddingTask,
  ): Promise<number[][]> {
    if (texts.length === 0) {
      return []
    }

    const embeddings: number[][] = []

    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const batch = texts.slice(i, i + BATCH_SIZE)

      const response = await this.ai.run(MODEL, {
        text: batch,
      }) as CloudflareEmbeddingResponse

      if (
        !response ||
        !Array.isArray(response.shape) ||
        !Array.isArray(response.data)
      ) {
        throw new Error(
          'Cloudflare returned an invalid embedding response.',
        )
      }

      const [numberOfEmbeddings, dimensions] = response.shape

      if (
        numberOfEmbeddings !== batch.length ||
        dimensions !== EMBEDDING_DIMENSIONS ||
        response.data.length !== batch.length
      ) {
        throw new Error(
          `Unexpected embedding response shape: ${response.shape.join('x')}.`,
        )
      }

      for (let j = 0; j < batch.length; j++) {
        const embedding = response.data[j]

        if (
          !Array.isArray(embedding) ||
          embedding.length !== EMBEDDING_DIMENSIONS ||
          embedding.some(value => !Number.isFinite(value))
        ) {
          throw new Error(
            `Invalid embedding returned for batch item ${i + j}.`,
          )
        }

        embeddings.push(embedding)
      }
    }

    return embeddings
  }
}
