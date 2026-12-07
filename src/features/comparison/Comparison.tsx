
import { useEffect, useState } from 'react'
import {
  History,
  Plus,
  Sparkles,
  FileText,
  Trash2,
  Clock3,
  ArrowRight,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

import ComparisonPaperSelector from './ComparisonPaperSelector'
import ComparisonResult from './ComparisonResult'

import { createComparisonRecord } from './comparison.data'
import type { ComparisonRecord } from './comparison.types'

import './comparison.css'

type ComparisonTab = 'new' | 'history'

const STORAGE_KEY = 'researchmate-comparisons'

interface ComparisonProps {
  documents: ResearchDocument[]
}

function loadComparisons(): ComparisonRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed as ComparisonRecord[] : []
  } catch {
    return []
  }
}

export default function Comparison({
  documents,
}: ComparisonProps) {
  const [activeTab, setActiveTab] =
    useState<ComparisonTab>('new')

  const [selectedPaperIds, setSelectedPaperIds] =
    useState<string[]>([])

  const [activeComparison, setActiveComparison] =
    useState<ComparisonRecord | null>(null)

  const [comparisons, setComparisons] =
    useState<ComparisonRecord[]>(loadComparisons)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(comparisons),
      )
    } catch (error) {
      console.error('Failed to save comparison history:', error)
    }
  }, [comparisons])

  function togglePaper(id: string) {
    setSelectedPaperIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : current.length < 5
          ? [...current, id]
          : current,
    )
  }

  const canGenerate =
    selectedPaperIds.length >= 2 &&
    selectedPaperIds.length <= 5

  function handleGenerateComparison() {
    if (!canGenerate) return

    const comparison = createComparisonRecord(
      selectedPaperIds,
      documents,
    )

    setComparisons((current) => [
      comparison,
      ...current,
    ])

    setActiveComparison(comparison)
  }

  function handleDeleteComparison(id: string) {
    setComparisons((current) =>
      current.filter((comparison) => comparison.id !== id),
    )
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat('en-AU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(date))
  }

  if (activeComparison) {
    return (
      <ComparisonResult
        record={activeComparison}
        documents={documents}
        onBack={() => setActiveComparison(null)}
      />
    )
  }

  return (
    <main className="comparison-page">
      <header className="comparison-header">
        <div className="comparison-header__text">
          <div className="comparison-eyebrow">
            RESEARCH ANALYSIS
          </div>

          <h1>Compare Papers</h1>

          <p>
            Identify similarities, differences and research
            opportunities across your literature.
          </p>
        </div>
      </header>

      <nav className="comparison-tabs">
        <button
          type="button"
          className={`comparison-tab ${
            activeTab === 'new' ? 'is-active' : ''
          }`}
          onClick={() => setActiveTab('new')}
        >
          <Plus size={16} />
          New comparison
        </button>

        <button
          type="button"
          className={`comparison-tab ${
            activeTab === 'history' ? 'is-active' : ''
          }`}
          onClick={() => setActiveTab('history')}
        >
          <History size={16} />
          History
          {comparisons.length > 0 && (
            <span className="comparison-tab__count">
              {comparisons.length}
            </span>
          )}
        </button>
      </nav>

      <section className="comparison-content">
        {activeTab === 'new' ? (
          <>
            <ComparisonPaperSelector
              documents={documents}
              selectedIds={selectedPaperIds}
              onToggle={togglePaper}
            />

            <div className="comparison-generate">
              <div className="comparison-generate__info">
                <span>
                  {selectedPaperIds.length} of 2–5 papers selected
                </span>

                <p>
                  Select at least two ready papers to begin.
                </p>
              </div>

              <button
                type="button"
                className="comparison-generate__button"
                disabled={!canGenerate}
                onClick={handleGenerateComparison}
              >
                <Sparkles size={16} />
                Generate comparison
              </button>
            </div>
          </>
        ) : (
          <div className="comparison-history">
            <div className="comparison-history__heading">
              <div>
                <h2>Saved comparisons</h2>
                <p>
                  Revisit your previous research comparisons.
                </p>
              </div>

              <span>
                {comparisons.length} saved
              </span>
            </div>

            {comparisons.length > 0 ? (
              <div className="comparison-history__list">
                {comparisons.map((comparison) => {
                  const paperCount = comparison.paperIds.length

                  return (
                    <article
                      key={comparison.id}
                      className="comparison-history-card"
                    >
                      <div className="comparison-history-card__icon">
                        <FileText size={19} />
                      </div>

                      <div className="comparison-history-card__info">
                        <h3>{comparison.title}</h3>

                        <div className="comparison-history-card__metadata">
                          <span>
                            <FileText size={13} />
                            {paperCount} papers
                          </span>

                          <span>
                            <Clock3 size={13} />
                            {formatDate(comparison.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="comparison-history-card__actions">
                        <button
                          type="button"
                          className="comparison-history-card__open"
                          onClick={() => setActiveComparison(comparison)}
                        >
                          Open
                          <ArrowRight size={14} />
                        </button>

                        <button
                          type="button"
                          className="comparison-history-card__delete"
                          aria-label={`Delete ${comparison.title}`}
                          title="Delete comparison"
                          onClick={() =>
                            handleDeleteComparison(comparison.id)
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="comparison-history__empty">
                <div className="comparison-placeholder__icon">
                  <History size={25} />
                </div>

                <h2>No saved comparisons yet</h2>

                <p>
                  Comparisons you generate will automatically
                  appear here.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab('new')}
                >
                  <Plus size={15} />
                  Create your first comparison
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
