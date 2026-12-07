
import type { ResearchDocument } from '../documents/documents.types'

import type {
  ComparisonCell,
  ComparisonRecord,
} from './comparison.types'

export const initialComparisons: ComparisonRecord[] = [
  {
    id: 'comparison-001',
    title: 'Foundational Transformer and Retrieval Research',
    paperIds: ['doc-001', 'doc-002', 'doc-003'],
    createdAt: '2026-12-05T10:30:00.000Z',
    synthesis:
      'These three papers explore complementary approaches to modern language processing. Vaswani et al. introduce the Transformer architecture, Lewis et al. combine language generation with external knowledge retrieval, and Karpukhin et al. investigate dense retrieval for open-domain question answering. Together, they demonstrate the progression from attention-based architectures toward retrieval-augmented systems.',
    analysis: {
      objectives: [
        {
          content:
            'Introduce a sequence transduction architecture based entirely on attention mechanisms, eliminating recurrence and convolution.',
          citations: [{ documentId: 'doc-001', page: 1 }],
        },
        {
          content:
            'Improve knowledge-intensive NLP tasks by combining parametric language generation with non-parametric external memory.',
          citations: [{ documentId: 'doc-002', page: 1 }],
        },
        {
          content:
            'Develop an effective dense retrieval method for finding relevant passages in open-domain question answering.',
          citations: [{ documentId: 'doc-003', page: 1 }],
        },
      ],
      methodologies: [
        {
          content:
            'Uses multi-head self-attention, positional encodings and feed-forward networks.',
          citations: [{ documentId: 'doc-001', page: 3 }],
        },
        {
          content:
            'Uses a retriever-generator architecture, with retrieved passages conditioning the generation process.',
          citations: [{ documentId: 'doc-002', page: 2 }],
        },
        {
          content:
            'Uses a dual-encoder architecture to independently encode questions and passages into dense vectors.',
          citations: [{ documentId: 'doc-003', page: 2 }],
        },
      ],
      findings: [
        {
          content:
            'Demonstrates that attention-only architectures can outperform recurrent and convolutional approaches on machine translation benchmarks.',
          citations: [{ documentId: 'doc-001', page: 1 }],
        },
        {
          content:
            'Shows that retrieval-augmented generation can improve performance on knowledge-intensive tasks.',
          citations: [{ documentId: 'doc-002', page: 1 }],
        },
        {
          content:
            'Demonstrates that dense retrieval can outperform traditional sparse retrieval approaches on open-domain QA benchmarks.',
          citations: [{ documentId: 'doc-003', page: 1 }],
        },
      ],
      limitations: [
        {
          content:
            'The original architecture has quadratic attention complexity with respect to sequence length.',
          citations: [{ documentId: 'doc-001', page: 6 }],
        },
        {
          content:
            'Generation quality depends partly on the quality and relevance of retrieved documents.',
          citations: [{ documentId: 'doc-002', page: 8 }],
        },
        {
          content:
            'Retriever performance depends on the training data and the availability of relevant indexed passages.',
          citations: [{ documentId: 'doc-003', page: 8 }],
        },
      ],
      gaps: [
        {
          content:
            'More efficient attention mechanisms could improve the scalability of Transformer models.',
          citations: [{ documentId: 'doc-001', page: 6 }],
        },
        {
          content:
            'Improved retrieval mechanisms and stronger evidence attribution could make retrieval-augmented generation more reliable.',
          citations: [{ documentId: 'doc-002', page: 8 }],
        },
        {
          content:
            'Improving retrieval robustness across domains remains an important research direction.',
          citations: [{ documentId: 'doc-003', page: 8 }],
        },
      ],
    },
  },
]

export function createComparisonRecord(
  paperIds: string[],
  documents: ResearchDocument[],
): ComparisonRecord {
  const papers = paperIds
    .map((id) => documents.find((document) => document.id === id))
    .filter((paper): paper is ResearchDocument => Boolean(paper))

  function createCells(dimension: string): ComparisonCell[] {
    return papers.map((paper) => ({
      content:
        `AI analysis of "${paper.title}" for ${dimension.toLowerCase()} ` +
        'will be available once the research analysis backend is connected.',
      citations: [],
    }))
  }

  return {
    id: `comparison-${Date.now()}`,
    title: `Comparison of ${papers.length} research papers`,
    paperIds: papers.map((paper) => paper.id),
    createdAt: new Date().toISOString(),

    synthesis:
      'This comparison has been created for the selected papers. ' +
      'An evidence-based synthesis will be generated once document ' +
      'extraction and AI analysis are connected.',

    analysis: {
      objectives: createCells('Research objectives'),
      methodologies: createCells('Methodologies'),
      findings: createCells('Key findings'),
      limitations: createCells('Limitations'),
      gaps: createCells('Research gaps'),
    },
  }
}
