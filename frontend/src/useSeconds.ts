import { useEffect, useState } from 'react'

/** Whole seconds since the component appeared. */
export function useSeconds() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])

  return seconds
}
