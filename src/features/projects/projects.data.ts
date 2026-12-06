import type { ResearchProject } from './projects.types'

export const initialProjects: ResearchProject[] = [
  {
    id: 'project-001',
    name: 'Retrieval-Augmented Generation',
    description:
      'Exploring retrieval methods, architectures and limitations of RAG systems.',
    objective:
      'Understand how retrieval-augmented generation improves factual accuracy in large language models, and identify the limitations of current approaches.',
    color: 'violet',

    documentIds: [
      'doc-002',
      'doc-003',
      'doc-005',
    ],

    conversations: [
      {
        id: 'chat-001',
        title: 'Comparing dense and sparse retrieval',
        updatedAt: '2026-12-05T10:30:00Z',
      },
      {
        id: 'chat-002',
        title: 'Limitations of current RAG systems',
        updatedAt: '2026-12-04T14:20:00Z',
      },
      {
        id: 'chat-003',
        title: 'Understanding retrieval evaluation',
        updatedAt: '2026-12-02T09:15:00Z',
      },
    ],

    notes: [
      {
        id: 'note-001',
        title: 'Initial research direction',
        content:
          'Investigate the relationship between retrieval quality and final generation accuracy. Pay particular attention to retrieval failures and hallucinations.',
        updatedAt: '2026-12-04T12:00:00Z',
      },
      {
        id: 'note-002',
        title: 'Potential research gap',
        content:
          'Explore how current RAG systems handle conflicting information across multiple retrieved documents.',
        updatedAt: '2026-12-05T08:00:00Z',
      },
    ],

    createdAt: '2026-11-28T10:00:00Z',
    updatedAt: '2026-12-05T10:30:00Z',
  },

  {
    id: 'project-002',
    name: 'Transformer Architectures',
    description:
      'Studying attention mechanisms and the evolution of transformer-based models.',
    objective:
      'Examine the fundamental design of transformer architectures and understand how attention mechanisms influence model performance.',

    color: 'blue',

    documentIds: [
      'doc-001',
      'doc-006',
    ],

    conversations: [
      {
        id: 'chat-004',
        title: 'How self-attention works',
        updatedAt: '2026-12-03T11:00:00Z',
      },
      {
        id: 'chat-005',
        title: 'Comparing BERT and Transformers',
        updatedAt: '2026-12-01T16:30:00Z',
      },
    ],

    notes: [
      {
        id: 'note-003',
        title: 'Attention mechanism',
        content:
          'Review how query, key and value representations interact within the self-attention mechanism.',
        updatedAt: '2026-12-03T11:00:00Z',
      },
    ],

    createdAt: '2026-11-25T09:00:00Z',
    updatedAt: '2026-12-03T11:00:00Z',
  },

  {
    id: 'project-003',
    name: 'Large Language Models',
    description:
      'Understanding model scaling, few-shot learning and emerging LLM capabilities.',
    objective:
      'Investigate how model size, training data and architecture affect the capabilities of large language models.',

    color: 'emerald',

    documentIds: [
      'doc-004',
      'doc-005',
    ],

    conversations: [
      {
        id: 'chat-006',
        title: 'Understanding few-shot learning',
        updatedAt: '2026-11-30T13:45:00Z',
      },
    ],

    notes: [],

    createdAt: '2026-11-20T08:30:00Z',
    updatedAt: '2026-11-30T13:45:00Z',
  },
]