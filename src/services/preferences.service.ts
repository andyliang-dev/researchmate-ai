import { supabase } from '../lib/supabase'

export interface Preferences {
  appearance: {
    density: 'comfortable' | 'compact'
    animations: boolean
  }

  ai: {
    defaultModel: string
    responseStyle: 'concise' | 'balanced' | 'detailed'
    explanations: boolean
  }

  research: {
    citationStyle: string
    pageNumbers: boolean
    recentPapers: boolean
  }
}

export const defaultPreferences: Preferences = {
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

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error) throw error

  if (!data.user) {
    throw new Error('You must be signed in.')
  }

  return data.user.id
}

// Load user preferences.
export async function getPreferences(): Promise<Preferences> {
  const { error: authError, data: authData } =
    await supabase.auth.getUser()

  if (authError) throw authError

  if (!authData.user) {
    return structuredClone(defaultPreferences)
  }

  const { data, error } = await supabase
    .from('user_preferences')
    .select('preferences')
    .eq('user_id', authData.user.id)
    .maybeSingle()

  if (error) throw error

  if (!data?.preferences) {
    return structuredClone(defaultPreferences)
  }

  const saved = data.preferences as Partial<Preferences>

  return {
    appearance: {
      ...defaultPreferences.appearance,
      ...saved.appearance,
    },

    ai: {
      ...defaultPreferences.ai,
      ...saved.ai,
    },

    research: {
      ...defaultPreferences.research,
      ...saved.research,
    },
  }
}

// Save user preferences.
export async function savePreferences(
  preferences: Preferences,
): Promise<void> {
  const userId = await getCurrentUserId()

  const { error } = await supabase
    .from('user_preferences')
    .upsert({
      user_id: userId,
      preferences,
      updated_at: new Date().toISOString(),
    })

  if (error) throw error
}