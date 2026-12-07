
import { useEffect, useState } from 'react'
import {
  Settings2,
  Sparkles,
  BookOpen,
  UserRound,
  Shield,
  RotateCcw,
  Check,
} from 'lucide-react'

import './settings.css'

type Preferences = {
  appearance: {
    density: 'comfortable' | 'compact'
    animations: boolean
  }
  ai: {
    defaultModel: 'auto' | 'manual'
    responseStyle: 'balanced' | 'concise' | 'detailed'
    explanations: boolean
  }
  research: {
    citationStyle: 'APA 7' | 'MLA 9' | 'Chicago' | 'IEEE'
    pageNumbers: boolean
    recentPapers: boolean
  }
}

const STORAGE_KEY = 'researchmate-settings'

const defaults: Preferences = {
  appearance: {
    density: 'comfortable',
    animations: true,
  },
  ai: {
    defaultModel: 'auto',
    responseStyle: 'balanced',
    explanations: true,
  },
  research: {
    citationStyle: 'APA 7',
    pageNumbers: true,
    recentPapers: false,
  },
}

function loadPreferences(): Preferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return defaults

    const parsed = JSON.parse(saved)

    return {
      appearance: {
        ...defaults.appearance,
        ...parsed.appearance,
      },
      ai: {
        ...defaults.ai,
        ...parsed.ai,
      },
      research: {
        ...defaults.research,
        ...parsed.research,
      },
    }
  } catch {
    return defaults
  }
}

type SelectOption = {
  label: string
  value: string
}

function SelectField({
  label,
  description,
  value,
  options,
  onChange,
}: {
  label: string
  description: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}) {
  return (
    <div className="settings-control">
      <div className="settings-control__copy">
        <span className="settings-control__label">{label}</span>
        <span className="settings-control__description">
          {description}
        </span>
      </div>

      <select
        className="settings-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="settings-control">
      <div className="settings-control__copy">
        <span className="settings-control__label">{label}</span>
        <span className="settings-control__description">
          {description}
        </span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="settings-switch"
        data-checked={checked}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="settings-section">
      <div className="settings-section__header">
        <div className="settings-section__icon">{icon}</div>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      <div className="settings-section__body">
        {children}
      </div>
    </section>
  )
}

export default function Settings() {
  const [preferences, setPreferences] =
    useState<Preferences>(loadPreferences)

  const [saveError, setSaveError] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences),
      )
      setSaveError(false)
    } catch (error) {
      console.error('Failed to save settings:', error)
      setSaveError(true)
    }
  }, [preferences])

  const update = <K extends keyof Preferences>(
    section: K,
    values: Partial<Preferences[K]>,
  ) => {
    setPreferences((current) => ({
      ...current,
      [section]: {
        ...current[section],
        ...values,
      },
    }))
  }

  const reset = () => {
    setPreferences(defaults)
  }

  return (
    <main className="settings-page">
      <header className="settings-page__header">
        <div>
          <span className="settings-eyebrow">
            WORKSPACE PREFERENCES
          </span>
          <h1>Settings</h1>
          <p>
            Personalise your ResearchMate experience.
          </p>
        </div>

        <div className="settings-save-status">
          {saveError ? (
            <span className="settings-save-status--error">
              Unable to save
            </span>
          ) : (
            <>
              <Check size={15} />
              Preferences saved
            </>
          )}
        </div>
      </header>

      <div className="settings-sections">
        <Section
          icon={<Settings2 size={19} />}
          title="Appearance"
          description="Adjust how ResearchMate looks and feels."
        >
          <SelectField
            label="Interface density"
            description="Choose your preferred interface spacing."
            value={preferences.appearance.density}
            options={[
              { label: 'Comfortable', value: 'comfortable' },
              { label: 'Compact', value: 'compact' },
            ]}
            onChange={(value) =>
              update('appearance', {
                density: value as Preferences['appearance']['density'],
              })
            }
          />

          <Toggle
            label="Interface animations"
            description="Enable subtle transitions and animations."
            checked={preferences.appearance.animations}
            onChange={(value) =>
              update('appearance', { animations: value })
            }
          />
        </Section>

        <Section
          icon={<Sparkles size={19} />}
          title="AI Preferences"
          description="Configure how your research assistant responds."
        >
          <SelectField
            label="Default AI model"
            description="Choose your default model selection behaviour."
            value={preferences.ai.defaultModel}
            options={[
              { label: 'Automatic selection', value: 'auto' },
              { label: 'Manual selection', value: 'manual' },
            ]}
            onChange={(value) =>
              update('ai', {
                defaultModel: value as Preferences['ai']['defaultModel'],
              })
            }
          />

          <SelectField
            label="Response style"
            description="Choose how detailed your answers should be."
            value={preferences.ai.responseStyle}
            options={[
              { label: 'Balanced', value: 'balanced' },
              { label: 'Concise', value: 'concise' },
              { label: 'Detailed', value: 'detailed' },
            ]}
            onChange={(value) =>
              update('ai', {
                responseStyle: value as Preferences['ai']['responseStyle'],
              })
            }
          />

          <Toggle
            label="Explain technical concepts"
            description="Prefer explanations of complex academic terminology."
            checked={preferences.ai.explanations}
            onChange={(value) =>
              update('ai', { explanations: value })
            }
          />
        </Section>

        <Section
          icon={<BookOpen size={19} />}
          title="Research Preferences"
          description="Set your academic research defaults."
        >
          <SelectField
            label="Citation style"
            description="Your preferred academic referencing format."
            value={preferences.research.citationStyle}
            options={[
              { label: 'APA 7th edition', value: 'APA 7' },
              { label: 'MLA 9th edition', value: 'MLA 9' },
              { label: 'Chicago', value: 'Chicago' },
              { label: 'IEEE', value: 'IEEE' },
            ]}
            onChange={(value) =>
              update('research', {
                citationStyle: value as Preferences['research']['citationStyle'],
              })
            }
          />

          <Toggle
            label="Include page numbers"
            description="Prefer citations with supporting page numbers."
            checked={preferences.research.pageNumbers}
            onChange={(value) =>
              update('research', { pageNumbers: value })
            }
          />

          <Toggle
            label="Prioritise recent research"
            description="Prefer newer publications when searching literature."
            checked={preferences.research.recentPapers}
            onChange={(value) =>
              update('research', { recentPapers: value })
            }
          />
        </Section>

        <Section
          icon={<UserRound size={19} />}
          title="Account"
          description="Manage your profile and account details."
        >
          <div className="settings-coming-soon">
            <span>Account management</span>
            <span className="settings-coming-soon__badge">
              Coming soon
            </span>
            <p>
              Profile management, authentication and account
              preferences will be available after Supabase integration.
            </p>
          </div>
        </Section>

        <Section
          icon={<Shield size={19} />}
          title="Data & Privacy"
          description="Manage your research data and privacy."
        >
          <div className="settings-coming-soon">
            <span>Data management</span>
            <span className="settings-coming-soon__badge">
              Coming soon
            </span>
            <p>
              Cloud data management, data export and account
              deletion controls will be available after backend integration.
            </p>
          </div>
        </Section>
      </div>

      <div className="settings-reset">
        <div>
          <h3>Reset preferences</h3>
          <p>Restore all settings to their default values.</p>
        </div>

        <button
          type="button"
          onClick={reset}
          className="settings-reset__button"
        >
          <RotateCcw size={15} />
          Reset to defaults
        </button>
      </div>

      <p className="settings-page__footer">
        Preferences are currently stored locally in this browser.
      </p>
    </main>
  )
}
