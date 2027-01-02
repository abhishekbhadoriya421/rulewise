import { useState } from 'react'
import { toast } from 'sonner'
import { clearCache } from './api'

type Props = { onNewChat?: () => void }

/** The blue bar. "New chat" appears once there is a chat to clear. */
export function Header({ onNewChat }: Props) {
  const [clearing, setClearing] = useState(false)

  async function handleClearCache() {
    setClearing(true)
    try {
      await clearCache()
      toast.success('Cache cleared')
    } catch {
      toast.error('Could not clear cache')
    } finally {
      setClearing(false)
    }
  }

  return (
    <header className="bg-brand text-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Logo className="size-9" />
          {/* On a phone there is no room for the name next to both buttons. */}
          <span className={`text-xl font-extrabold tracking-tight ${onNewChat ? 'max-sm:sr-only' : ''}`}>RuleWise</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearCache}
            disabled={clearing}
            className="h-11 rounded-full px-3 text-sm font-bold whitespace-nowrap text-white hover:bg-white/15 focus-visible:outline-white disabled:opacity-60"
          >
            Clear cache
          </button>
          {onNewChat && (
            <button
              type="button"
              onClick={onNewChat}
              className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-brand-dark hover:bg-on-brand focus-visible:outline-white"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              New chat
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

/** A page with one line highlighted. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <rect width="36" height="36" rx="10" fill="#fff" />
      <rect x="7" y="14" width="22" height="8" rx="2.5" className="fill-marker" />
      <path d="M10 10h16M10 18h16M10 26h9" className="stroke-brand" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  )
}
