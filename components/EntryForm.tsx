'use client'

import { useActionState, useEffect, useRef } from 'react'
import { ActionState, ChangelogEntry, EntryType } from '@/lib/types'

const ENTRY_TYPES: { value: EntryType; label: string }[] = [
  { value: 'feature', label: 'New Feature' },
  { value: 'improvement', label: 'Improvement' },
  { value: 'bugfix', label: 'Bug Fix' },
  { value: 'other', label: 'Other' },
]

interface Props {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>
  initialData?: ChangelogEntry
  submitLabel?: string
  onSuccess?: () => void
}

export default function EntryForm({
  action,
  initialData,
  submitLabel = 'Publish Entry',
  onSuccess,
}: Props) {
  const [state, formAction, isPending] = useActionState(action, null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state && 'success' in state) {
      formRef.current?.reset()
      onSuccess?.()
    }
  }, [state, onSuccess])

  // Default date = now (datetime-local format)
  const defaultDate = initialData
    ? new Date(initialData.published_at).toISOString().slice(0, 16)
    : new Date().toISOString().slice(0, 16)

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state && 'error' in state && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {state.error}
        </div>
      )}

      {state && 'success' in state && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">
          Entry saved successfully.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Title */}
        <div className="sm:col-span-2">
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            defaultValue={initialData?.title}
            placeholder="e.g. Dark mode is here!"
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Type */}
        <div>
          <label
            htmlFor="type"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Type
          </label>
          <select
            id="type"
            name="type"
            defaultValue={initialData?.type ?? 'feature'}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
          >
            {ENTRY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Version */}
        <div>
          <label
            htmlFor="version"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Version{' '}
            <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            id="version"
            name="version"
            type="text"
            defaultValue={initialData?.version ?? ''}
            placeholder="e.g. v2.5.0"
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Publish date */}
        <div className="sm:col-span-2">
          <label
            htmlFor="published_at"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Publish Date
          </label>
          <input
            id="published_at"
            name="published_at"
            type="datetime-local"
            defaultValue={defaultDate}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Description <span className="text-red-500">*</span>{' '}
            <span className="text-gray-400 font-normal">
              — Markdown supported
            </span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={6}
            defaultValue={initialData?.description}
            placeholder={`## What's new\n\nDescribe the update here. **Markdown** is supported.\n\n- Feature A\n- Feature B`}
            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono resize-y"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors disabled:cursor-wait"
        >
          {isPending ? 'Saving…' : submitLabel}
        </button>
        {initialData && (
          <a
            href="/admin"
            className="text-sm text-gray-500 hover:text-gray-700 font-medium"
          >
            Cancel
          </a>
        )}
      </div>
    </form>
  )
}
