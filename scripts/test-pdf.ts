
import { readFile } from 'node:fs/promises'
import { extractPdf } from '../worker/document-pipeline/extraction/pdf'
import { cleanExtractedPages } from '../worker/document-pipeline/preprocessing/clean-text'

async function main() {
  const filePath = process.argv[2]

  if (!filePath) {
    throw new Error('Please provide a PDF file path.')
  }

  const file = await readFile(filePath)

  const extracted = await extractPdf(new Uint8Array(file))
  const cleaned = cleanExtractedPages(extracted.pages)

  console.log('Total pages:', cleaned.totalPages)

  for (const page of cleaned.pages) {
    console.log(`\n========== CLEANED PAGE ${page.pageNumber} ==========\n`)
    console.log(page.content)
  }
}

main().catch(console.error)
