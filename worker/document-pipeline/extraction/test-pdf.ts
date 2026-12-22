
import { readFile } from 'node:fs/promises'
import { extractPdf } from './pdf'

async function main() {
  const filePath = process.argv[2]

  if (!filePath) {
    throw new Error('Please provide a PDF file path.')
  }

  const file = await readFile(filePath)

  const result = await extractPdf(new Uint8Array(file))

  console.log('Total pages:', result.totalPages)

  for (const page of result.pages) {
    console.log(`\n========== PAGE ${page.pageNumber} ==========\n`)
    console.log(page.content)
  }
}

main().catch(console.error)
