import { useEffect, useRef, useState } from 'react'
import { askQuestion, messageFor } from './api'
import { Composer } from './Composer'
import { DocumentSheet } from './DocumentSheet'
import { Header } from './Header'
import { Landing } from './Landing'
import { TurnView, type Turn } from './TurnView'
import { useUpload } from './useUpload'

export default function App() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [draft, setDraft] = useState('')
  const { documents, upload, choose, cancel, save, refresh } = useUpload()
  const nextId = useRef(1)
  // The request in progress, if any. Only one runs at a time.
  const request = useRef<AbortController | null>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  const busy = turns.some((turn) => turn.status === 'loading')
  const lastTurn = turns.at(-1)
  const onLanding = turns.length === 0

  useEffect(() => {
    if (onLanding) void refresh()
  }, [onLanding, refresh])

  useEffect(() => {
    if (lastTurn) bottom.current?.scrollIntoView({ block: 'end' })
  }, [lastTurn?.id, lastTurn?.status])

  async function run(id: number, question: string) {
    const controller = new AbortController()
    request.current = controller

    let result: Turn
    try {
      const { answer, sources } = await askQuestion(question, controller.signal)
      result = { id, question, status: 'done', answer, sources }
    } catch (error) {
      result = { id, question, status: 'error', message: messageFor(error) }
    }

    // "New chat" was pressed while waiting, so this result is no longer wanted.
    if (controller.signal.aborted) return
    request.current = null
    setTurns((all) => all.map((turn) => (turn.id === id ? result : turn)))
  }

  function send(text: string) {
    const question = text.trim()
    if (!question || request.current) return false
    const id = nextId.current++
    setTurns((all) => [...all, { id, question, status: 'loading' }])
    void run(id, question)
    return true
  }

  function retry({ id, question }: Turn) {
    if (request.current) return
    setTurns((all) => all.map((turn) => (turn.id === id ? { id, question, status: 'loading' } : turn)))
    void run(id, question)
  }

  function newChat() {
    request.current?.abort()
    request.current = null
    setTurns([])
    setDraft('')
  }

  const composer = (
    <Composer
      inputRef={input}
      value={draft}
      busy={busy}
      onChange={setDraft}
      onSend={() => {
        if (send(draft)) setDraft('')
      }}
    />
  )

  if (onLanding) {
    return (
      <>
        <Header />
        <Landing
          composer={composer}
          sheet={
            <DocumentSheet
              documents={documents}
              upload={upload}
              onChoose={choose}
              onCancel={cancel}
              onSave={save}
            />
          }
          onPick={(question) => {
            setDraft(question)
            input.current?.focus()
          }}
        />
      </>
    )
  }

  return (
    <div className="flex h-dvh flex-col">
      <Header onNewChat={newChat} />

      <main className="flex-1 overflow-y-auto">
        <div role="log" aria-label="Conversation" className="mx-auto max-w-3xl space-y-8 px-4 py-6 sm:py-8">
          {turns.map((turn) => (
            <TurnView key={turn.id} turn={turn} busy={busy} onRetry={() => retry(turn)} />
          ))}
        </div>
        <div ref={bottom} />
      </main>

      <footer className="mx-auto w-full max-w-3xl px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {composer}
      </footer>
    </div>
  )
}
