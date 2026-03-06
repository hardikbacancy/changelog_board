'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ActionState } from '@/lib/types'

function parseFormData(formData: FormData) {
  return {
    title: (formData.get('title') as string).trim(),
    description: (formData.get('description') as string).trim(),
    version: ((formData.get('version') as string) || '').trim() || null,
    type: formData.get('type') as string,
    published_at:
      (formData.get('published_at') as string) || new Date().toISOString(),
  }
}

export async function createEntry(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const payload = parseFormData(formData)

  if (!payload.title || !payload.description) {
    return { error: 'Title and description are required.' }
  }

  const { error } = await supabase.from('changelog_entries').insert(payload)

  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath('/admin')
  return { success: true }
}

export async function updateEntry(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const payload = parseFormData(formData)

  if (!payload.title || !payload.description) {
    return { error: 'Title and description are required.' }
  }

  const { error } = await supabase
    .from('changelog_entries')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath('/admin')
  redirect('/admin')
}

export async function deleteEntry(id: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from('changelog_entries').delete().eq('id', id)

  revalidatePath('/')
  revalidatePath('/admin')
}
