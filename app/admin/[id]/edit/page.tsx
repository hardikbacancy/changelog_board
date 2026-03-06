import { createClient } from '@/lib/supabase/server'
import { updateEntry } from '@/app/actions/entries'
import EntryForm from '@/components/EntryForm'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditEntryPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: entry } = await supabase
    .from('changelog_entries')
    .select('*')
    .eq('id', id)
    .single()

  if (!entry) notFound()

  const boundAction = updateEntry.bind(null, id)

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <a
          href="/admin"
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1.5"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Dashboard
        </a>
      </div>

      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Edit Entry</h2>
          <p className="text-sm text-gray-500 mt-0.5 truncate">{entry.title}</p>
        </div>
        <div className="p-6">
          <EntryForm
            action={boundAction}
            initialData={entry}
            submitLabel="Save Changes"
          />
        </div>
      </section>
    </main>
  )
}
