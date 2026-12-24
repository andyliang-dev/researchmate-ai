
import type { ExtractedPage } from '../extraction/pdf'

export interface CleanedPage {
  pageNumber: number
  content: string
}

export interface CleanedDocument {
  totalPages: number
  pages: CleanedPage[]
}

/**
 * Normalizes whitespace without destroying paragraph boundaries.
 */
function normalizeWhitespace(text: string): string {
  return text
    .replace(/\u00A0/g, ' ')
    .replace(/\u00AD/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Common prefixes that can form legitimate hyphenated words.
 * Avoid joining these automatically.
 */
const protectedPrefixes = new Set([
  'anti',
  'co',
  'cross',
  'ex',
  'non',
  'pre',
  'post',
  're',
  'self',
  'semi',
  'sub',
  'super',
  'well',
])

/**
 * Repairs words split by a hyphen at a line boundary.
 *
 * Example:
 *   experimen-
 *   tal
 *
 * Becomes:
 *   experimental
 *
 * This is heuristic-based, not dictionary validation.
 */
function dehyphenateLineBreaks(text: string): string {
  return text.replace(
    /([a-z]{2,})-\n([a-z]{2,})/g,
    (match, firstPart: string, secondPart: string) => {
      if (protectedPrefixes.has(firstPart.toLowerCase())) {
        return match
      }

      return firstPart + secondPart
    },
  )
}

/**
 * Produces a normalized representation for comparing
 * potentially repeated headers and footers.
 */
function normalizeForComparison(line: string): string {
  return line
    .toLowerCase()
    .replace(/\d+/g, '#')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Finds repeated lines occurring near the top or bottom
 * of multiple pages.
 */
function findRepeatedHeadersAndFooters(
  pages: ExtractedPage[],
): Set<string> {
  const occurrences = new Map<string, number>()

  for (const page of pages) {
    const lines = page.content.split('\n')

    const candidates = [
      ...lines.slice(0, 3),
      ...lines.slice(-3),
    ]

    const uniqueCandidates = new Set(
      candidates
        .map(normalizeForComparison)
        .filter(line => line.length > 0 && line.length <= 120),
    )

    for (const candidate of uniqueCandidates) {
      occurrences.set(
        candidate,
        (occurrences.get(candidate) ?? 0) + 1,
      )
    }
  }

  const minimumOccurrences = Math.max(
    3,
    Math.ceil(pages.length * 0.3),
  )

  return new Set(
    [...occurrences.entries()]
      .filter(([, count]) => count >= minimumOccurrences)
      .map(([line]) => line),
  )
}

/**
 * Cleans extracted PDF pages while preserving page numbers.
 */
export function cleanExtractedPages(
  pages: ExtractedPage[],
): CleanedDocument {
  const repeatedLines = findRepeatedHeadersAndFooters(pages)

  const cleanedPages = pages.map(page => {
    const normalizedText = normalizeWhitespace(page.content)

    const dehyphenatedText = dehyphenateLineBreaks(normalizedText)

    const cleanedLines = dehyphenatedText
      .split('\n')
      .filter(line => {
        const normalized = normalizeForComparison(line)

        return !repeatedLines.has(normalized)
      })

    return {
      pageNumber: page.pageNumber,
      content: cleanedLines.join('\n').trim(),
    }
  })

  return {
    totalPages: pages.length,
    pages: cleanedPages,
  }
}
