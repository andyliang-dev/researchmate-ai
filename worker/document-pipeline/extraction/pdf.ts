
import { extractText, getDocumentProxy } from 'unpdf'

export interface ExtractedPage {
  pageNumber: number
  content: string
}

export interface ExtractedPdf {
  totalPages: number
  pages: ExtractedPage[]
}

export async function extractPdf(
  data: Uint8Array,
): Promise<ExtractedPdf> {
  const pdf = await getDocumentProxy(data)

  const { totalPages, text } = await extractText(pdf, {
    mergePages: false,
  })

  const pages: ExtractedPage[] = text.map(
    (content, index) => ({
      pageNumber: index + 1,
      content,
    }),
  )

  return {
    totalPages,
    pages,
  }
}
