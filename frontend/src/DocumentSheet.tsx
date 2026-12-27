import { useRef, useState, type DragEvent } from 'react'
import type { Upload } from './useUpload'
import { useSeconds } from './useSeconds'

type Props = {
  documents: string[] | null
  upload: Upload
  onChoose: (file: File) => void
  onCancel: () => void
  onSave: (file: File) => void
}

/** A sheet of paper that takes a PDF and lists the saved ones. */
export function DocumentSheet({ documents, upload, onChoose, onCancel, onSave }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const uploading = upload.status === 'uploading'

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file && !uploading) onChoose(file)
  }

  return (
    <section aria-labelledby="documents-title" className="relative">
      <div aria-hidden="true" className="absolute inset-0 rotate-3 rounded-2xl bg-[#a9c5fa]" />
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
        }}
        onDrop={handleDrop}
        className="relative rounded-2xl bg-panel p-5 text-ink shadow-lift"
      >
        <h2 id="documents-title" className="text-lg font-extrabold">
          Your documents
        </h2>

        <div
          className={`mt-3 rounded-xl border-2 border-dashed px-4 py-5 text-center ${
            dragging && !uploading ? 'border-brand bg-on-brand' : 'border-[#8ea3c4] bg-quiet'
          }`}
        >
          {uploading ? (
            <Uploading name={upload.name} />
          ) : upload.status === 'chosen' ? (
            <>
              <p className="font-semibold wrap-anywhere">{upload.file.name}</p>
              <p className="mt-0.5 text-sm text-muted">{formatSize(upload.file.size)}, not saved yet</p>
              <div className="mt-3 flex justify-center gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => onSave(upload.file)}
                  className="h-11 rounded-full bg-brand px-7 font-bold text-white hover:bg-brand-dark"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="h-11 rounded-full px-5 font-bold text-brand-dark hover:bg-on-brand"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => input.current?.click()}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-white hover:bg-brand-dark"
              >
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  className="size-5 fill-none stroke-current"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 13V3.5M6 7l4-4 4 4M3.5 12.5v4h13v-4" />
                </svg>
                Choose a PDF
              </button>
              <p className="mt-2 hidden text-sm text-muted md:block">or drop it here</p>
            </>
          )}
          <input
            ref={input}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              // Cleared so that choosing the same file again still counts as a change.
              event.target.value = ''
              if (file) onChoose(file)
            }}
          />
        </div>

        <div role="status">
          {upload.status === 'error' && (
            <div className="mt-3 rounded-xl bg-[#fff1ee] p-3 text-sm text-[#7d2114]">
              <p className="wrap-anywhere">{upload.message}</p>
              {upload.file && (
                <button
                  type="button"
                  onClick={() => onSave(upload.file!)}
                  className="mt-1 min-h-11 font-bold underline underline-offset-2"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        {documents?.length === 0 && upload.status === 'idle' && (
          <p className="mt-3 text-sm text-muted">Nothing saved yet. Your first PDF will show up here.</p>
        )}
        {!!documents?.length && (
          <ul tabIndex={0} aria-label="Saved documents" className="mt-3 max-h-36 space-y-1 overflow-y-auto">
            {documents.map((name) => (
              <li key={name} className="flex items-start gap-2 py-1 text-[0.95rem] leading-snug">
                <svg viewBox="0 0 16 20" aria-hidden="true" className="mt-px h-4.5 shrink-0">
                  <path d="M1 1h9l5 5v13H1z" className="fill-on-brand stroke-brand" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M4.5 10h7M4.5 14h5" className="stroke-brand" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <span
                  className={`min-w-0 wrap-anywhere ${
                    upload.status === 'saved' && upload.name === name
                      ? 'animate-mark bg-linear-to-r from-marker to-marker bg-no-repeat px-1 font-semibold motion-reduce:animate-none'
                      : ''
                  }`}
                >
                  {name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function formatSize(bytes: number) {
  const mb = bytes / 1024 / 1024
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function Uploading({ name }: { name: string }) {
  const seconds = useSeconds()
  return (
    <div role="status">
      <span
        aria-hidden="true"
        className="mx-auto block size-6 animate-spin rounded-full border-3 border-line border-t-brand motion-reduce:animate-none"
      />
      <p className="mt-2 font-semibold wrap-anywhere">
        Reading {name}…{' '}
        <span aria-hidden="true" className="font-normal text-muted tabular-nums">
          {seconds}s
        </span>
      </p>
      <p className="mt-1 text-sm text-muted">A long document can take a few minutes.</p>
    </div>
  )
}
