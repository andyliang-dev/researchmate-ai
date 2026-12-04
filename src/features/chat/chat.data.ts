
import type {
  Citation,
  Conversation,
  ResearchAction,
  ResearchPaper,
} from './chat.types'

export const mockPapers: ResearchPaper[] = [
  {
    id: 'paper-1',
    title: 'Attention Is All You Need',
    authors: 'Vaswani et al.',
    year: 2017,
    fileName: 'attention-is-all-you-need.pdf',
    pages: 15,
  },
  {
    id: 'paper-2',
    title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
    authors: 'Lewis et al.',
    year: 2020,
    fileName: 'retrieval-augmented-generation.pdf',
    pages: 16,
  },
  {
    id: 'paper-3',
    title: 'Dense Passage Retrieval for Open-Domain Question Answering',
    authors: 'Karpukhin et al.',
    year: 2020,
    fileName: 'dense-passage-retrieval.pdf',
    pages: 12,
  },
]

export const mockConversations: Conversation[] = [
  {
    id: 'conversation-1',
    title: 'Understanding retrieval-augmented generation',
    updatedAt: 'Today',
  },
  {
    id: 'conversation-2',
    title: 'Comparing dense and sparse retrieval',
    updatedAt: 'Yesterday',
  },
  {
    id: 'conversation-3',
    title: 'Transformer architecture analysis',
    updatedAt: '2 days ago',
  },
]

export const researchActions: ResearchAction[] = [
  {
    id: 'summarise',
    label: 'Summarise papers',
    description: 'Extract the main arguments and findings',
    icon: 'file-text',
    prompt: 'Summarise the key arguments, methodology and findings of the selected papers.',
  },
  {
    id: 'methodology',
    label: 'Explain methodology',
    description: 'Understand research methods and experiments',
    icon: 'flask-conical',
    prompt: 'Explain the methodology used in the selected papers.',
  },
  {
    id: 'limitations',
    label: 'Find limitations',
    description: 'Identify weaknesses and future directions',
    icon: 'search',
    prompt: 'Identify the limitations and potential future research directions in the selected papers.',
  },
  {
    id: 'compare',
    label: 'Compare findings',
    description: 'Discover agreements and disagreements',
    icon: 'git-compare-arrows',
    prompt: 'Compare the key findings across the selected papers.',
  },
]

export const mockCitations: Citation[] = [
  {
    id: 'citation-1',
    paperId: 'paper-1',
    page: 3,
    excerpt:
      'The Transformer follows this overall architecture using stacked self-attention and point-wise, fully connected layers for both the encoder and decoder.',
  },
  {
    id: 'citation-2',
    paperId: 'paper-2',
    page: 2,
    excerpt:
      'RAG models combine parametric memory with non-parametric memory, accessed by a neural retriever.',
  },
  {
    id: 'citation-3',
    paperId: 'paper-3',
    page: 1,
    excerpt:
      'Dense representations can be used to retrieve passages from a large corpus efficiently.',
  },
]
