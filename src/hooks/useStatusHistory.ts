import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { CardStatusHistory } from '../lib/types'

export function useStatusHistory(cardId: string) {
  const [history, setHistory] = useState<CardStatusHistory[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('card_status_history')
      .select('*')
      .eq('card_id', cardId)
      .order('created_at', { ascending: false })
    setHistory((data ?? []) as CardStatusHistory[])
    setLoading(false)
  }, [cardId])

  useEffect(() => {
    void load()
  }, [load])

  return { history, loading, refresh: load }
}
