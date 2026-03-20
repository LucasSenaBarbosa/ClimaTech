'use client'

import { useEffect, useRef } from 'react'

/**
 * Calls `callback` on a fixed interval while `enabled` is true.
 * Uses a stable ref for the callback so the interval is never torn down
 * when the callback identity changes — the root component is never
 * unmounted/remounted during polling.
 */
export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number,
  enabled: boolean
): void {
  const callbackRef = useRef(callback)

  // Keep the ref current without resetting the interval
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) return

    const id = setInterval(() => {
      void callbackRef.current()
    }, intervalMs)

    return () => clearInterval(id)
  }, [enabled, intervalMs])
}
