import { createClient } from '@/lib/supabase/server'
import { ChangelogEntry } from '@/lib/types'
import { deleteEntry } from '@/app/actions/entries'
import { createEntry } from '@/app/actions/entries'
import EntryForm from '@/components/EntryForm'
import AdminEntryRow from '@/components/AdminEntryRow'

export const revalidate = 0

const TYPE_LABELS: Record<string, string> = {
  feature: 'New Feature',
  bugfix: 'Bug Fix',
  improvement: 'Improvement',
  other: 'Other',
}

export default async function AdminPage() {
  const supabase = await createClient()

  const { data: entries } = await supabase
    .from('changelog_entries')
    .select('*')
    .order('published_at', { ascending: false })

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      {/* New entry form */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm mb-10">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            New Changelog Entry
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Published immediately on the public page.
          </p>
        </div>
        <div className="p-6">
          <EntryForm action={createEntry} submitLabel="Publish Entry" />
        </div>
      </section>

      {/* Entry list */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            All Entries
            <span className="ml-2 text-sm font-normal text-gray-400">
              ({entries?.length ?? 0})
            </span>
          </h2>
        </div>

        {!entries || entries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
            <p className="text-gray-400 text-sm">
              No entries yet. Create your first one above.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-100">
              {entries.map((entry: ChangelogEntry) => (
                <AdminEntryRow
                  key={entry.id}
                  entry={entry}
                  typeLabel={TYPE_LABELS[entry.type] ?? 'Update'}
                  deleteAction={deleteEntry.bind(null, entry.id)}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
