# ResearchMate AI

**An AI-powered research assistant for reading, understanding, organising, and comparing academic documents.**

ResearchMate AI is a document-focused AI research assistant designed to help users work with academic papers and other research materials. Rather than functioning as a generic chatbot, it aims to provide an organised research workspace where users can upload documents, ask questions grounded in their sources, manage research projects, and compare multiple documents.

The project focuses on combining document processing, Retrieval-Augmented Generation (RAG), and contextual AI conversations to make academic research more efficient and accessible.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Document Processing Pipeline](#document-processing-pipeline)
- [Retrieval-Augmented Generation](#retrieval-augmented-generation)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Roadmap](#roadmap)

---

## Overview

ResearchMate AI aims to simplify the research process by bringing document management and AI-powered analysis into a single workspace.

Users can organise their research materials into projects, upload documents, maintain contextual conversations, and compare academic papers.

The long-term goal is to build a reliable research assistant that produces contextually relevant, evidence-based responses grounded in uploaded documents, with traceable citations.

### Core Objectives

- **Document-centric AI:** Ground AI conversations in user-provided research materials rather than relying exclusively on general model knowledge.
- **Contextual retrieval:** Retrieve relevant passages from uploaded documents to provide more accurate and relevant responses.
- **Research organisation:** Organise documents and conversations into dedicated research projects.
- **Document comparison:** Support the analysis and comparison of multiple academic papers.
- **Source traceability:** Provide citations that allow users to trace AI-generated responses back to their original documents.

---

## Features

### Implemented

| Feature | Description |
|---|---|
| User authentication | Email-based registration, login, and logout using Supabase Auth. |
| Chat creation | Create and manage AI conversations. |
| Document upload | Upload and manage research documents through the interface. |
| Project management | Create and organise research projects. |
| Document comparison interface | Dedicated workspace for comparing multiple documents. |
| Conversation persistence | Persist authenticated users' conversations through Supabase. |
| Local persistence | Maintain conversations and workspace data for unauthenticated sessions using local storage. |
| Responsive application layout | Sidebar navigation, chat workspace, document management, and project views. |

### In Development / Planned

| Feature | Description |
|---|---|
| Document text extraction | Extract text and metadata from uploaded documents. |
| Intelligent chunking | Split extracted documents into manageable, contextually meaningful chunks. |
| Vector embeddings | Generate semantic vector representations of document chunks. |
| Vector database | Store and retrieve document embeddings using PostgreSQL and pgvector. |
| Semantic search | Retrieve relevant document passages based on user queries. |
| RAG-powered conversations | Generate responses using retrieved document context. |
| Source citations | Provide page-level references to supporting document passages. |
| Multi-document retrieval | Retrieve information across multiple documents within a research project. |
| Advanced document comparison | Identify similarities, differences, and contrasting findings across research papers. |
| Conversation memory | Maintain relevant contextual information across conversations. |
| Retrieval optimisation | Improve retrieval accuracy through evaluation, hybrid search, and reranking. |

---

## Technology Stack

ResearchMate AI uses a modern web application architecture with a React frontend, Cloudflare Workers backend, and Supabase-managed database and authentication services.

| Technology | Purpose |
|---|---|
| React 19 | Frontend user interface |
| TypeScript | Type safety and application logic |
| Vite | Frontend development and build tooling |
| Tailwind-independent custom CSS | Application styling and design system |
| Lucide React | Interface icons |
| Cloudflare Workers | Backend API and serverless execution |
| Cloudflare Wrangler | Local development and deployment tooling |
| Supabase | Backend-as-a-Service |
| PostgreSQL | Relational database |
| Supabase Auth | User authentication |
| Supabase Storage | Document file storage |
| pgvector | Vector storage and similarity search (planned) |

### Infrastructure

- **Frontend:** React application built with Vite.
- **Backend:** Cloudflare Worker exposing API endpoints.
- **Database:** Supabase PostgreSQL.
- **Authentication:** Supabase Auth.
- **File storage:** Supabase Storage.
- **Vector search:** PostgreSQL with pgvector (planned).

---

## Architecture

The application follows a frontend-backend architecture.

```text
                    ResearchMate AI
                          |
              +-----------+-----------+
              |                       |
         React Frontend          Supabase
              |                       |
              |                 +-----+------+
              |                 |            |
              |              Auth       PostgreSQL
              |                              |
              |                         File Metadata
              |                         Conversations
              |                         Projects
              |                         Documents
              |
        Cloudflare Worker
              |
         Backend API
              |
       Future AI Services
              |
       +------+------+
       |             |
   Embeddings    LLM Provider
       |
   pgvector
```

### Frontend

The frontend is responsible for:

- User interaction and application navigation.
- Chat and conversation management.
- Document upload and management.
- Research project organisation.
- Document comparison interfaces.
- Communicating with backend APIs and Supabase services.

### Backend

The Cloudflare Worker provides the server-side execution environment for backend functionality.

Responsibilities include:

- Exposing API endpoints.
- Handling server-side operations.
- Integrating external AI services.
- Processing document ingestion requests.
- Coordinating retrieval and generation workflows.

### Database

Supabase provides the persistent data layer, including authentication and PostgreSQL-backed application data.

---

## Document Processing Pipeline

A central component of ResearchMate AI is its document ingestion pipeline.

The pipeline will transform uploaded documents into searchable, structured representations that can be used by the AI retrieval system.

### Planned Processing Workflow

```text
Document Upload
      |
      v
Text & Metadata Extraction
      |
      v
Text Preprocessing
      |
      v
Document Chunking
      |
      +----------------------+
      |                      |
      v                      v
Store Raw Chunks       Generate Embeddings
                             |
                             v
                       Vector Storage
                             |
                             v
                       pgvector
```

### 1. Document Extraction

Extract text and relevant metadata from uploaded documents.

Metadata may include:

- Document title
- Author information
- Page count
- Publication information
- Document type
- Page-level text

### 2. Text Preprocessing

Clean extracted text while preserving important document structure, including headings, paragraphs, and page boundaries.

### 3. Document Chunking

Split documents into smaller sections suitable for embedding and retrieval.

The initial approach will investigate recursive, structure-aware chunking to preserve semantic context.

### 4. Embedding Generation

Convert individual text chunks into numerical vector representations using an embedding model.

These embeddings enable semantic similarity search.

### 5. Storage

Store the original chunk text, associated metadata, and vector embeddings in PostgreSQL using Supabase and pgvector.

---

## Retrieval-Augmented Generation (RAG)

ResearchMate AI will use Retrieval-Augmented Generation to ground AI-generated responses in uploaded research documents.

Rather than passing entire documents directly into an LLM, the system will retrieve relevant passages based on the user's question.

### Retrieval Workflow

```text
User Question
      |
      v
Generate Query Embedding
      |
      v
Vector Similarity Search
      |
      v
Retrieve Relevant Chunks
      |
      v
Construct Contextual Prompt
      |
      v
LLM Response Generation
      |
      v
Response with Citations
```

### Key Components

**Semantic Search**

Use vector similarity to identify passages that are conceptually relevant to the user's question, even when the wording differs.

**Context Construction**

Combine retrieved passages with the user's question and system instructions to construct a contextual prompt.

**Grounded Generation**

Generate responses using retrieved document content as supporting evidence.

**Citation Generation**

Associate generated responses with their supporting document passages, allowing users to trace information back to its original source.

---

## Database Design

The application uses Supabase PostgreSQL for persistent data management.

The database schema will evolve as document processing and retrieval functionality are implemented.

### Core Entities

| Entity | Responsibility |
|---|---|
| Users | User accounts and authentication |
| Projects | Research project organisation |
| Documents | Uploaded document records and metadata |
| Conversations | Chat sessions |
| Messages | Individual conversation messages |
| Document Chunks | Extracted and segmented document text |
| Embeddings | Vector representations of document chunks |

### Planned Document Chunk Schema

A document chunk will contain information such as:

| Field | Description |
|---|---|
| id | Unique chunk identifier |
| document_id | Parent document reference |
| chunk_index | Position within the document |
| content | Original chunk text |
| page_start | Starting page number |
| page_end | Ending page number |
| embedding | Vector representation |
| metadata | Additional structured metadata |

Document chunks will be associated with their original documents to maintain traceability and support source-level citations.

---

## Project Structure

The frontend is organised by application features and reusable components to maintain separation of concerns.

```text
researchmate-ai/
│
├── public/
│
├── src/
│   ├── components/
│   │   └── layout/
│   │
│   ├── features/
│   │   ├── chat/
│   │   ├── documents/
│   │   ├── projects/
│   │   ├── comparison/
│   │   └── settings/
│   │
│   ├── lib/
│   │
│   ├── contexts/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── worker/
│   └── index.ts
│
├── supabase/
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── wrangler.jsonc
└── README.md
```

*Note: This is a high-level representation. Individual files and additional directories may vary as development progresses.*

---

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Node.js
- npm
- Git
- A Supabase project
- Cloudflare account (for Worker deployment)

### 1. Clone the Repository

```bash
git clone https://github.com/andyliang-dev/researchmate-ai.git

cd researchmate-ai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Configure the corresponding server-side variables for the Cloudflare Worker.

### 4. Run the Frontend

```bash
npm run dev
```

The Vite development server will start, typically at:

```text
http://localhost:5173
```

### 5. Run the Cloudflare Worker Locally

```bash
npx wrangler dev
```

The Worker will typically be available at:

```text
http://localhost:8787
```

### 6. Build the Application

```bash
npm run build
```

This runs TypeScript project builds followed by the Vite production build.

---

## Environment Variables

The application uses separate environment variables for frontend and backend configuration.

| Variable | Environment | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Frontend | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Supabase publishable key |
| `SUPABASE_URL` | Cloudflare Worker | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Cloudflare Worker | Supabase publishable key |

**Security considerations:**

- Never commit `.env` files or private credentials.
- Use Cloudflare secrets or environment variables for server-side configuration.
- Never expose service role keys or private API credentials in frontend code.
- Keep `.gitignore` configured to exclude local environment files.

---

## Development

### Build

```bash
npm run build
```

### Local Frontend Development

```bash
npm run dev
```

### Local Backend Development

```bash
npx wrangler dev
```

### Cloudflare Deployment

```bash
npx wrangler deploy
```

The production frontend and backend are deployed through Cloudflare infrastructure.

---

## Roadmap

ResearchMate AI is being developed incrementally, with an emphasis on building a reliable document processing and retrieval foundation before introducing more advanced AI capabilities.

### Phase 1 — Application Foundation

- [x] React frontend architecture
- [x] Supabase authentication
- [x] Chat creation and management
- [x] Document upload interface
- [x] Research project management
- [x] Document comparison interface
- [x] Persistent conversations
- [x] Cloudflare Worker backend foundation

### Phase 2 — Document Processing

- [ ] PDF text extraction
- [ ] DOCX text extraction
- [ ] Document metadata extraction
- [ ] Text preprocessing
- [ ] Recursive document chunking
- [ ] Chunk storage in PostgreSQL

### Phase 3 — Embeddings & Retrieval

- [ ] Embedding model integration
- [ ] Vector storage using pgvector
- [ ] Vector similarity search
- [ ] Retrieval evaluation
- [ ] Retrieval optimisation

### Phase 4 — AI Research Assistant

- [ ] LLM integration
- [ ] RAG-powered conversations
- [ ] Document-grounded responses
- [ ] Page-level citations
- [ ] Multi-document retrieval
- [ ] Context-aware conversations

### Phase 5 — Advanced Research Capabilities

- [ ] Multi-paper comparison
- [ ] Cross-document analysis
- [ ] Conversation memory
- [ ] Hybrid retrieval
- [ ] Reranking
- [ ] Improved retrieval accuracy and evaluation

---

## Project Status

ResearchMate AI is under active development.

The initial frontend, authentication, workspace management, and application infrastructure have been established. Current development is focused on building the document ingestion pipeline, which will form the foundation for semantic retrieval and document-grounded AI conversations.

The long-term vision is to create a comprehensive AI-powered research workspace that helps users understand, organise, and extract insights from academic literature more effectively.

---

**Repository:** [andyliang-dev/researchmate-ai](https://github.com/andyliang-dev/researchmate-ai)

