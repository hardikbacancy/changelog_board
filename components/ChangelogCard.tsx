import ReactMarkdown from 'react-markdown'
import { ChangelogEntry } from '@/lib/types'
import ReactionBar from './ReactionBar'

const TYPE_CONFIG = {
  feature: {
    label: 'New Feature',
    className: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    dot: 'bg-indigo-500',
  },
  bugfix: {
    label: 'Bug Fix',
    className: 'bg-red-50 text-red-700 ring-red-200',
    dot: 'bg-red-500',
  },
  improvement: {
    label: 'Improvement',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  other: {
    label: 'Update',
    className: 'bg-gray-100 text-gray-600 ring-gray-200',
    dot: 'bg-gray-400',
  },
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

interface Props {
  entry: ChangelogEntry
  initialCounts: Record<string, number>
}

export default function ChangelogCard({ entry, initialCounts }: Props) {
  const typeConfig = TYPE_CONFIG[entry.type] ?? TYPE_CONFIG.other

  return (
    <article className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        {/* Meta row */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ring-inset ${typeConfig.className}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${typeConfig.dot}`} />
            {typeConfig.label}
          </span>

          {entry.version && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-gray-100 text-gray-600 border border-gray-200">
              {entry.version}
            </span>
          )}

          <time
            dateTime={entry.published_at}
            className="text-xs text-gray-400 ml-auto"
          >
            {formatDate(entry.published_at)}
          </time>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-gray-900 mb-3 leading-snug">
          {entry.title}
        </h2>

        {/* Description */}
        <div className="prose prose-sm prose-gray max-w-none text-gray-600 leading-relaxed">
          <ReactMarkdown>{entry.description}</ReactMarkdown>
        </div>
      </div>

      {/* Reaction bar */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
        <ReactionBar entryId={entry.id} initialCounts={initialCounts} />
      </div>
    </article>
  )
}
