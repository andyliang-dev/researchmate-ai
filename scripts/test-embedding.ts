
import { readFile } from 'node:fs/promises'

import { extractPdf } from '../worker/document-pipeline/extraction/pdf'
import { cleanExtractedPages } from '../worker/document-pipeline/preprocessing/clean-text'
import { chunkDocument } from '../worker/document-pipeline/chunking/chunk-text'

import { embedChunks } from '../worker/document-pipeline/embedding/embedding'
import { OllamaEmbeddingProvider } from '../worker/document-pipeline/embedding/providers/ollama'

async function main() {
  const filePath = process.argv[2]

  if (!filePath) {
    throw new Error('Please provide a PDF file path.')
  }

  const file = await readFile(filePath)

  console.log('Extracting PDF...')
  const extracted = await extractPdf(new Uint8Array(file))

  console.log('Preprocessing...')
  const cleaned = cleanExtractedPages(extracted.pages)

  console.log('Chunking...')
  const chunks = await chunkDocument(cleaned)

  console.log('Generating embeddings...')
  const provider = new OllamaEmbeddingProvider()
  const embeddedChunks = await embedChunks(chunks, provider)

  console.log('\n========== EMBEDDING RESULTS ==========')
  console.log('Total chunks:', embeddedChunks.length)

  if (embeddedChunks.length > 0) {
    console.log(
      'Embedding dimensions:',
      embeddedChunks[0].embedding.length,
    )

    console.log(
      'First embedding:',
      embeddedChunks[0].embedding.slice(0, 10),
    )
  }

  console.log('\nEmbedding pipeline completed successfully.')
}

main().catch(error => {
  console.error('Embedding pipeline test failed:', error)
  process.exitCode = 1
})
