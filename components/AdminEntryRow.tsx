'use client'

import { useState, useTransition } from 'react'
import { ChangelogEntry } from '@/lib/types'

interface Props {
  entry: ChangelogEntry
  typeLabel: string
  deleteAction: () => Promise<void>
}

const TYPE_COLORS: Record<string, string> = {
  feature: 'bg-indigo-100 text-indigo-700',
  bugfix: 'bg-red-100 text-red-700',
  improvement: 'bg-emerald-100 text-emerald-700',
  other: 'bg-gray-100 text-gray-600',
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function AdminEntryRow({
  entry,
  typeLabel,
  deleteAction,
}: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    startTransition(async () => {
      await deleteAction()
      setConfirmDelete(false)
    })
  }

  return (
    <div className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[entry.type] ?? TYPE_COLORS.other}`}
          >
            {typeLabel}
          </span>
          {entry.version && (
            <span className="text-xs font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
              {entry.version}
            </span>
          )}
          <span className="text-xs text-gray-400 ml-auto">
            {formatDate(entry.published_at)}
          </span>
        </div>
        <p className="text-sm font-medium text-gray-900 truncate">
          {entry.title}
        </p>
        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
          {entry.description.replace(/[#*`]/g, '').slice(0, 100)}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
        <a
          href={`/admin/${entry.id}/edit`}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
        >
          Edit
        </a>

        {confirmDelete ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-500">Sure?</span>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="text-xs font-semibold text-red-600 hover:text-red-800 px-2 py-1 rounded hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {isPending ? '…' : 'Yes'}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
            >
              No
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-xs font-medium text-gray-400 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  )
}
