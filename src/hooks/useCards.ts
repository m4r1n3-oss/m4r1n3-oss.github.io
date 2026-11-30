import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Card, CardInput, CardStatus } from '../lib/types'
import { importPayload } from '../lib/cardInput'

export type ImportMode = 'skip' | 'overwrite'

export interface ImportResult {
  inserted: number
  updated: number
  skipped: number
}

export function useCards(enabled: boolean) {
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: loadError } = await supabase
      .from('cards')
      .select('*')
      .order('created_at', { ascending: false })

    if (loadError) {
      setError(loadError.message)
    } else {
      setCards((data ?? []) as Card[])
      setError(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!enabled) return
    let active = true
    void (async () => {
      // 期限切れカードを自動で status=expired に更新（関数未作成でも続行）
      await supabase.rpc('mark_expired_cards')
      if (active) await load()
    })()
    return () => {
      active = false
    }
  }, [enabled, load])

  const insertMany = useCallback(
    async (inputs: CardInput[]) => {
      if (!inputs.length) return
      const { error: insertError } = await supabase.from('cards').insert(inputs)
      if (insertError) throw insertError
      await load()
    },
    [load],
  )

  const updateCard = useCallback(
    async (id: string, patch: Partial<CardInput>) => {
      const { error: updateError } = await supabase.from('cards').update(patch).eq('id', id)
      if (updateError) throw updateError
      await load()
    },
    [load],
  )

  const deleteCard = useCallback(
    async (id: string) => {
      const { error: deleteError } = await supabase.from('cards').delete().eq('id', id)
      if (deleteError) throw deleteError
      await load()
    },
    [load],
  )

  const importCards = useCallback(
    async (inputs: CardInput[], mode: ImportMode): Promise<ImportResult> => {
      const { data: existing, error: existingError } = await supabase
        .from('cards')
        .select('id, card_no')
      if (existingError) throw existingError

      const idByCardNo = new Map<string, string>()
      for (const row of (existing ?? []) as { id: string; card_no: string }[]) {
        idByCardNo.set(row.card_no, row.id)
      }

      const inserts: CardInput[] = []
      const updates: { id: string; input: CardInput }[] = []
      let skipped = 0

      for (const input of inputs) {
        const existingId = idByCardNo.get(input.card_no)
        if (existingId) {
          if (mode === 'skip') {
            skipped += 1
          } else {
            updates.push({ id: existingId, input })
          }
        } else {
          inserts.push(input)
        }
      }

      if (inserts.length) {
        const { error: insertError } = await supabase.from('cards').insert(inserts)
        if (insertError) throw insertError
      }

      if (updates.length) {
        const results = await Promise.all(
          updates.map((u) => supabase.from('cards').update(importPayload(u.input)).eq('id', u.id)),
        )
        const failed = results.find((r) => r.error)
        if (failed?.error) throw failed.error
      }

      await load()
      return { inserted: inserts.length, updated: updates.length, skipped }
    },
    [load],
  )

  const changeStatus = useCallback(
    async (cardId: string, status: CardStatus, note: string | null) => {
      const checkedAt = new Date().toISOString()
      const { error: updateError } = await supabase
        .from('cards')
        .update({ card_status: status, status_checked_at: checkedAt })
        .eq('id', cardId)
      if (updateError) throw updateError

      const { error: historyError } = await supabase.from('card_status_history').insert({
        card_id: cardId,
        status,
        checked_at: checkedAt,
        note,
      })
      if (historyError) throw historyError

      await load()
    },
    [load],
  )

  return {
    cards,
    loading,
    error,
    refresh: load,
    insertMany,
    updateCard,
    deleteCard,
    importCards,
    changeStatus,
  }
}
