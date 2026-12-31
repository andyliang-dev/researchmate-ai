
import { readFile } from 'node:fs/promises'
import { extractPdf } from '../worker/document-pipeline/extraction/pdf'
import { cleanExtractedPages } from '../worker/document-pipeline/preprocessing/clean-text'
import { chunkDocument } from '../worker/document-pipeline/chunking/chunk-text'

async function main() {
  // Read the PDF from the project root.
  const file = await readFile('simple.pdf')

  // Stage 1: Extract PDF text.
  const extracted = await extractPdf(new Uint8Array(file))

  console.log('PDF extraction complete.')
  console.log('Total pages:', extracted.totalPages)

  // Stage 2: Clean extracted text.
  const cleaned = cleanExtractedPages(extracted.pages)

  console.log('Preprocessing complete.')

  // Stage 3: Generate chunks.
  const chunks = await chunkDocument(cleaned)

  console.log('\n========== CHUNKING RESULTS ==========')
  console.log('Total chunks:', chunks.length)

  for (const chunk of chunks) {
    console.log(`\n========== CHUNK ${chunk.chunkIndex} ==========`)
    console.log('Pages:', chunk.pageStart, '-', chunk.pageEnd)
    console.log('Characters:', chunk.content.length)
    console.log('\n' + chunk.content)
  }
}

main().catch(error => {
  console.error('Pipeline test failed:', error)
  process.exitCode = 1
})
