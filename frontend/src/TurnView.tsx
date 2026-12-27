import type { ReactNode } from 'react'
import type { Source } from './api'
import { Logo } from './Header'
import { useSeconds } from './useSeconds'

/** One question and whatever has come back for it so far. */
export type Turn = { id: number; question: string } & (
  | { status: 'loading' }
  | { status: 'done'; answer: string; sources?: Source[] }
  | { status: 'error'; message: string }
)

/** True when the whole answer says that the documents don't cover the question. */
function isNotFound(answer: string) {
  const text = answer.trim().toLowerCase().replace(/’/g, "'")
  return /^(information not found[^.]*|i don't know)[.!]*$/.test(text)
}

function Loading() {
  const seconds = useSeconds()

  return (
    <Reply className="bg-panel">
      <p className="flex items-center gap-2.5 font-semibold">
        <span
          aria-hidden="true"
          className="size-4 shrink-0 animate-spin rounded-full border-[2.5px] border-line border-t-brand motion-reduce:animate-none"
        />
        Searching your documents…
        <span aria-hidden="true" className="font-normal text-muted tabular-nums">
          {seconds}s
        </span>
      </p>
      <p className="mt-1 text-sm text-muted">The model runs locally, so this can take 20 seconds or more.</p>
    </Reply>
  )
}

/** A message from RuleWise: the logo with a bubble beside it. */
function Reply({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className="flex animate-rise items-start gap-2.5 motion-reduce:animate-none sm:gap-3">
      <Logo className="size-9 shrink-0 rounded-[10px] shadow-card" />
      <div className={`min-w-0 rounded-2xl rounded-tl-md px-4 py-3 shadow-card ${className}`}>{children}</div>
    </div>
  )
}

function Sources({ sources = [] }: { sources?: Source[] }) {
  // Several chunks can come from the same page, so show each page once.
  const labels = [...new Set(sources.map(({ file_name, page }) => `${file_name}, page ${page}`))]
  if (labels.length === 0) return null

  return (
    <ul aria-label="Sources" className="mt-2.5 flex flex-wrap gap-1.5">
      {labels.map((label) => (
        <li key={label} className="rounded bg-marker px-2 py-0.5 text-sm font-semibold wrap-anywhere text-ink">
          {label}
        </li>
      ))}
    </ul>
  )
}

type Props = { turn: Turn; busy: boolean; onRetry: () => void }

export function TurnView({ turn, busy, onRetry }: Props) {
  return (
    <article className="space-y-4">
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 wrap-anywhere whitespace-pre-wrap text-white">
        {turn.question}
      </p>

      {turn.status === 'loading' && <Loading />}

      {turn.status === 'done' && (
        <Reply className={isNotFound(turn.answer) ? 'bg-quiet text-muted' : 'bg-panel'}>
          <p className="leading-relaxed wrap-anywhere whitespace-pre-wrap">{turn.answer}</p>
          <Sources sources={turn.sources} />
        </Reply>
      )}

      {turn.status === 'error' && (
        <Reply className="bg-[#fff1ee] text-[#7d2114]">
          <p className="wrap-anywhere">{turn.message}</p>
          <button
            type="button"
            onClick={onRetry}
            disabled={busy}
            className="mt-3 h-11 rounded-full bg-[#a92d1c] px-5 text-sm font-bold text-white hover:bg-[#8a2214] disabled:opacity-50"
          >
            Retry
          </button>
        </Reply>
      )}
    </article>
  )
}
