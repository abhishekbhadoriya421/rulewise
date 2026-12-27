import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { ApiError, listDocuments, messageFor, uploadDocument } from './api'

export type Upload =
  | { status: 'idle' }
  | { status: 'chosen'; file: File }
  | { status: 'uploading'; name: string }
  | { status: 'saved'; name: string }
  | { status: 'error'; message: string; file?: File }

export function useUpload() {
  // null: not known, because the backend is down or has no document list.
  const [documents, setDocuments] = useState<string[] | null>(null)
  const [upload, setUpload] = useState<Upload>({ status: 'idle' })

  const refresh = useCallback(async () => {
    setDocuments(await listDocuments().catch(() => null))
  }, [])

  /** Holds a file until the user presses Save. Nothing is sent yet. */
  function choose(file: File) {
    if (upload.status === 'uploading') return
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setUpload({ status: 'error', message: `${file.name} is not a PDF. Choose a PDF file.` })
      return
    }
    setUpload({ status: 'chosen', file })
  }

  function cancel() {
    setUpload({ status: 'idle' })
  }

  async function save(file: File) {
    if (upload.status === 'uploading') return
    setUpload({ status: 'uploading', name: file.name })
    try {
      await uploadDocument(file)
      setUpload({ status: 'saved', name: file.name })
      toast.success('File saved successfully', { description: file.name })
      await refresh()
    } catch (error) {
      // A 4xx means the backend refused this file, so sending it again won't help.
      const refused = error instanceof ApiError && error.status !== undefined && error.status < 500
      setUpload({ status: 'error', message: messageFor(error), file: refused ? undefined : file })
    }
  }

  return { documents, upload, choose, cancel, save, refresh }
}
