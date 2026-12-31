
import type { DocumentChunk } from '../chunking/chunk-text'

export type EmbeddingTask = 'search_document' | 'search_query'

export interface EmbeddingProvider {
  embed(
    texts: string[],
    task: EmbeddingTask,
  ): Promise<number[][]>
}

export interface EmbeddedChunk extends DocumentChunk {
  embedding: number[]
}

export async function embedChunks(
  chunks: DocumentChunk[],
  provider: EmbeddingProvider,
): Promise<EmbeddedChunk[]> {
  if (chunks.length === 0) {
    return []
  }

  const embeddings = await provider.embed(
    chunks.map(chunk => chunk.content),
    'search_document',
  )

  if (embeddings.length !== chunks.length) {
    throw new Error(
      `Expected ${chunks.length} embeddings, received ${embeddings.length}.`,
    )
  }

  return chunks.map((chunk, index) => {
    const embedding = embeddings[index]

    if (!embedding || embedding.length === 0) {
      throw new Error(`Invalid embedding for chunk ${chunk.chunkIndex}.`)
    }

    return {
      ...chunk,
      embedding,
    }
  })
}
