import type { KeyboardEvent, Ref } from 'react'

type Props = {
  inputRef: Ref<HTMLTextAreaElement>
  value: string
  busy: boolean
  onChange: (value: string) => void
  onSend: () => void
}

// Focus the box straight away with a mouse, but don't pop up the keyboard on a phone.
const hasMouse = window.matchMedia('(pointer: fine)').matches

export function Composer({ inputRef, value, busy, onChange, onSend }: Props) {
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: Enter is confirming a word in an input method (e.g. Hindi), not sending.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    onSend()
  }

  return (
    <form
      className="flex items-end gap-2 rounded-[1.75rem] bg-panel p-1.5 text-ink shadow-lift has-[textarea:focus-visible]:ring-3 has-[textarea:focus-visible]:ring-marker in-[footer]:has-[textarea:focus-visible]:ring-brand"
      onSubmit={(event) => {
        event.preventDefault()
        onSend()
      }}
    >
      <textarea
        ref={inputRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus={hasMouse}
        rows={1}
        aria-label="Your question"
        placeholder="Ask about your documents"
        className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 pl-4 text-base outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        disabled={busy || !value.trim()}
        className="h-11 shrink-0 rounded-full bg-brand px-5 font-bold text-white hover:bg-brand-dark disabled:bg-page disabled:text-muted"
      >
        {busy ? 'Waiting…' : 'Send'}
      </button>
    </form>
  )
}
