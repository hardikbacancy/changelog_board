import { createClient } from '@/lib/supabase/server'
import { ChangelogEntry } from '@/lib/types'
import Header from '@/components/Header'
import ChangelogCard from '@/components/ChangelogCard'

export const revalidate = 0

export default async function HomePage() {
  const supabase = await createClient()

  const { data: entries } = await supabase
    .from('changelog_entries')
    .select('*')
    .order('published_at', { ascending: false })

  const { data: reactionData } = await supabase
    .from('reactions')
    .select('entry_id, emoji')

  // Build a map: entryId -> emoji -> count
  const reactionCounts: Record<string, Record<string, number>> = {}
  if (reactionData) {
    for (const r of reactionData) {
      if (!reactionCounts[r.entry_id]) reactionCounts[r.entry_id] = {}
      reactionCounts[r.entry_id][r.emoji] =
        (reactionCounts[r.entry_id][r.emoji] || 0) + 1
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-12">
        {!entries || entries.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-4xl mb-4">📋</p>
            <p className="text-gray-500 text-lg font-medium">No updates yet.</p>
            <p className="text-gray-400 text-sm mt-1">Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {entries.map((entry: ChangelogEntry) => (
              <ChangelogCard
                key={entry.id}
                entry={entry}
                initialCounts={reactionCounts[entry.id] || {}}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
