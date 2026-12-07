
export type ComparisonDimension =
  | 'objectives'
  | 'methodologies'
  | 'findings'
  | 'limitations'
  | 'gaps'

export interface PaperCitation {
  documentId: string
  page: number
  excerpt?: string
}

export interface ComparisonCell {
  content: string
  citations: PaperCitation[]
}

export interface ComparisonAnalysis {
  objectives: ComparisonCell[]
  methodologies: ComparisonCell[]
  findings: ComparisonCell[]
  limitations: ComparisonCell[]
  gaps: ComparisonCell[]
}

export interface ComparisonRecord {
  id: string
  title: string
  paperIds: string[]
  createdAt: string
  synthesis: string
  analysis: ComparisonAnalysis
}
