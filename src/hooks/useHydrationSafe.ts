'use client'

import { useEffect, useState } from 'react'

/**
 * Hook to prevent hydration mismatches caused by browser extensions
 * Returns true only after the component has mounted on the client
 */
export function useHydrationSafe() {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  return isHydrated
}