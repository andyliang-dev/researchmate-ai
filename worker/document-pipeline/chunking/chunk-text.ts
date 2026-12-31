
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import type { CleanedDocument } from '../preprocessing/clean-text'

export interface DocumentChunk {
  chunkIndex: number
  content: string
  pageStart: number
  pageEnd: number
  pageNumbers: number[]
}

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1800,
  chunkOverlap: 250,
})

export async function chunkDocument(
  document: CleanedDocument,
): Promise<DocumentChunk[]> {
  const chunks: DocumentChunk[] = []

  for (const page of document.pages) {
    if (!page.content.trim()) {
      continue
    }

    const pageChunks = await splitter.splitText(page.content)

    for (const content of pageChunks) {
      chunks.push({
        chunkIndex: chunks.length,
        content,
        pageStart: page.pageNumber,
        pageEnd: page.pageNumber,
        pageNumbers: [page.pageNumber],
      })
    }
  }

  return chunks
}
