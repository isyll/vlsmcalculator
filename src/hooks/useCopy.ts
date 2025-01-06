import { useCallback, useEffect, useState } from 'react'

export function useCopy(timeout = 1800) {
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), timeout)
    return () => window.clearTimeout(timer)
  }, [copied, timeout])

  const copy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
    } catch {
      setCopied(null)
    }
  }, [])

  return { copied, copy }
}
