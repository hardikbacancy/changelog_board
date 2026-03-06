'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { EmojiType } from '@/lib/types'

const EMOJIS: { emoji: EmojiType; label: string }[] = [
  { emoji: '👍', label: 'Like' },
  { emoji: '❤️', label: 'Love' },
  { emoji: '🎉', label: 'Celebrate' },
]

function getOrCreateSessionId(): string {
  let id = localStorage.getItem('changelog_session_id')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('changelog_session_id', id)
  }
  return id
}

interface Props {
  entryId: string
  initialCounts: Record<string, number>
}

export default function ReactionBar({ entryId, initialCounts }: Props) {
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts)
  const [userReactions, setUserReactions] = useState<Set<EmojiType>>(new Set())
  const [pending, setPending] = useState<Set<EmojiType>>(new Set())
  const [mounted, setMounted] = useState(false)

  const sessionIdRef = useRef<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const sessionId = getOrCreateSessionId()
    sessionIdRef.current = sessionId
    setMounted(true)

    // Fetch this browser's existing reactions for the entry
    supabase
      .from('reactions')
      .select('emoji')
      .eq('entry_id', entryId)
      .eq('session_id', sessionId)
      .then(({ data }) => {
        if (data) {
          setUserReactions(new Set(data.map((r) => r.emoji as EmojiType)))
        }
      })

    // Realtime: only handle OTHER users' reactions (ours are handled optimistically)
    const channel = supabase
      .channel(`reactions:${entryId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'reactions',
          filter: `entry_id=eq.${entryId}`,
        },
        (payload) => {
          if (payload.new.session_id === sessionIdRef.current) return
          setCounts((prev) => ({
            ...prev,
            [payload.new.emoji]: (prev[payload.new.emoji] || 0) + 1,
          }))
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'reactions',
          filter: `entry_id=eq.${entryId}`,
        },
        (payload) => {
          if (payload.old.session_id === sessionIdRef.current) return
          const emoji = payload.old.emoji as string
          setCounts((prev) => ({
            ...prev,
            [emoji]: Math.max((prev[emoji] || 0) - 1, 0),
          }))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryId])

  const toggle = useCallback(
    async (emoji: EmojiType) => {
      if (!mounted || pending.has(emoji)) return

      const sessionId = sessionIdRef.current!
      const hasReacted = userReactions.has(emoji)

      // Optimistic update
      setPending((p) => new Set([...p, emoji]))

      if (hasReacted) {
        setUserReactions((p) => {
          const next = new Set(p)
          next.delete(emoji)
          return next
        })
        setCounts((p) => ({
          ...p,
          [emoji]: Math.max((p[emoji] || 0) - 1, 0),
        }))
        await supabase
          .from('reactions')
          .delete()
          .eq('entry_id', entryId)
          .eq('emoji', emoji)
          .eq('session_id', sessionId)
      } else {
        setUserReactions((p) => new Set([...p, emoji]))
        setCounts((p) => ({ ...p, [emoji]: (p[emoji] || 0) + 1 }))
        await supabase.from('reactions').insert({
          entry_id: entryId,
          emoji,
          session_id: sessionId,
        })
      }

      setPending((p) => {
        const next = new Set(p)
        next.delete(emoji)
        return next
      })
    },
    [mounted, pending, userReactions, entryId, supabase]
  )

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {EMOJIS.map(({ emoji, label }) => {
        const count = counts[emoji] || 0
        const active = mounted && userReactions.has(emoji)
        const isLoading = pending.has(emoji)

        return (
          <button
            key={emoji}
            onClick={() => toggle(emoji)}
            disabled={!mounted || isLoading}
            title={label}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
              border transition-all duration-150 select-none
              ${
                active
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-800 shadow-sm scale-105'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
              }
              ${isLoading ? 'opacity-60 cursor-wait' : 'cursor-pointer'}
              disabled:cursor-default
            `}
            aria-label={`${label} — ${count} reaction${count !== 1 ? 's' : ''}`}
            aria-pressed={active}
          >
            <span className="text-base leading-none">{emoji}</span>
            {count > 0 && (
              <span className="tabular-nums text-xs font-semibold">{count}</span>
            )}
          </button>
        )
      })}

      <span className="text-xs text-gray-400 ml-1 hidden sm:inline">
        React to this update
      </span>
    </div>
  )
}
