export type EntryType = 'feature' | 'bugfix' | 'improvement' | 'other'
export type EmojiType = '👍' | '❤️' | '🎉'

export interface ChangelogEntry {
  id: string
  title: string
  description: string
  version: string | null
  type: EntryType
  published_at: string
  created_at: string
  updated_at: string
}

export interface Reaction {
  id: string
  entry_id: string
  emoji: EmojiType
  session_id: string
  created_at: string
}

export type ActionState = { error: string } | { success: true } | null
