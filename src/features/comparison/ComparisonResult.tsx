
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Sparkles,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

import type {
  ComparisonDimension,
  ComparisonRecord,
} from './comparison.types'

interface ComparisonResultProps {
  record: ComparisonRecord
  documents: ResearchDocument[]
  onBack: () => void
}

const dimensions: {
  key: ComparisonDimension
  label: string
  description: string
}[] = [
  {
    key: 'objectives',
    label: 'Research objectives',
    description: 'What each paper aims to investigate',
  },
  {
    key: 'methodologies',
    label: 'Methodologies',
    description: 'Methods, models and experimental approaches',
  },
  {
    key: 'findings',
    label: 'Key findings',
    description: 'Main results and contributions',
  },
  {
    key: 'limitations',
    label: 'Limitations',
    description: 'Constraints and weaknesses identified',
  },
  {
    key: 'gaps',
    label: 'Research gaps',
    description: 'Open questions and opportunities for further research',
  },
]

export default function ComparisonResult({
  record,
  documents,
  onBack,
}: ComparisonResultProps) {
  const papers = record.paperIds
    .map((id) => documents.find((document) => document.id === id))
    .filter((document): document is ResearchDocument => Boolean(document))

  return (
    <main className="comparison-result">
      <button
        type="button"
        className="comparison-result__back"
        onClick={onBack}
      >
        <ArrowLeft size={16} />
        Back to comparison
      </button>

      <header className="comparison-result__header">
        <div>
          <div className="comparison-eyebrow">
            RESEARCH ANALYSIS
          </div>

          <h1>{record.title}</h1>

          <p>
            Comparing {papers.length} research papers across five
            dimensions.
          </p>
        </div>

        <div className="comparison-result__paper-count">
          <FileText size={16} />
          {papers.length} papers
        </div>
      </header>

      <div className="comparison-demo-notice">
        <Sparkles size={17} />

        <div>
          <strong>Demonstration analysis</strong>
          <p>
            This is illustrative sample content. Findings and page
            references have not yet been verified against the original
            papers.
          </p>
        </div>
      </div>

      <section className="comparison-synthesis">
        <div className="comparison-result__section-heading">
          <div className="comparison-result__heading-icon">
            <BookOpen size={17} />
          </div>

          <div>
            <h2>Overall synthesis</h2>
            <p>How these papers relate to one another</p>
          </div>
        </div>

        <p className="comparison-synthesis__content">
          {record.synthesis}
        </p>
      </section>

      <section className="comparison-table-section">
        <div className="comparison-result__section-heading">
          <div className="comparison-result__heading-icon">
            <FileText size={17} />
          </div>

          <div>
            <h2>Detailed comparison</h2>
            <p>
              Examine each paper across the same research dimensions.
            </p>
          </div>
        </div>

        <div className="comparison-table-scroll">
          <table className="comparison-table">
            <thead>
              <tr>
                <th className="comparison-table__dimension-header">
                  Research dimension
                </th>

                {papers.map((paper) => (
                  <th key={paper.id}>
                    <div className="comparison-table__paper-heading">
                      <FileText size={16} />

                      <div>
                        <strong>{paper.title}</strong>
                        <span>
                          {paper.year}
                          {paper.authors.length > 0 &&
                            ` · ${paper.authors[0]}`}
                        </span>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {dimensions.map((dimension) => {
                const cells = record.analysis[dimension.key]

                return (
                  <tr key={dimension.key}>
                    <th className="comparison-table__dimension">
                      <strong>{dimension.label}</strong>
                      <span>{dimension.description}</span>
                    </th>

                    {papers.map((paper, index) => {
                      const cell = cells[index]

                      return (
                        <td key={paper.id}>
                          {cell ? (
                            <div className="comparison-table__cell">
                              <p>{cell.content}</p>

                              {cell.citations.length > 0 && (
                                <div className="comparison-citations">
                                  {cell.citations.map((citation, citationIndex) => {
                                    const citedDocument = documents.find(
                                      (document) =>
                                        document.id === citation.documentId,
                                    )

                                    return (
                                      <span
                                        key={`${citation.documentId}-${citation.page}-${citationIndex}`}
                                        className="comparison-citation"
                                        title={
                                          citation.excerpt ??
                                          'Demonstration citation'
                                        }
                                      >
                                        <FileText size={12} />
                                        {citedDocument?.title ?? 'Source paper'}
                                        {' · p. '}
                                        {citation.page}
                                      </span>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="comparison-table__missing">
                              No analysis available
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
