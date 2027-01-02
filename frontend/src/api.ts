export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '')

export type Source = { file_name: string; page: number }

export type Answer = {
  answer: string
  /** Where the answer came from. May be empty or missing. */
  sources?: Source[]
}

/** An error whose message is ready to show to the user. */
export class ApiError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }
}

export function messageFor(error: unknown) {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}

// There is no timeout on purpose: the local model can take 20+ seconds.
async function request(path: string, init?: RequestInit) {
  let response: Response
  try {
    response = await fetch(API_URL + path, init)
  } catch (error) {
    if (init?.signal?.aborted) throw error
    // The browser reports a stopped server and a CORS block in the same way.
    throw new ApiError(`Can't reach the backend at ${API_URL}. Check that it is running, then retry.`)
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    // For a problem with the user's input, FastAPI's "detail" says what to fix.
    const detail = response.status < 500 && response.status !== 404 && data?.detail
    throw new ApiError(
      typeof detail === 'string'
        ? detail
        : `The backend returned an error (${response.status}). Check its terminal, then retry.`,
      response.status,
    )
  }
  return data
}

export async function askQuestion(question: string, signal: AbortSignal): Promise<Answer> {
  const data = await request('/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
    signal,
  })
  if (typeof data?.answer !== 'string') {
    throw new ApiError('The backend sent a reply this page could not read.')
  }
  return data
}

/** Names of the saved documents. */
export async function listDocuments(): Promise<string[]> {
  const data = await request('/documents')
  return Array.isArray(data?.documents) ? data.documents : []
}

export async function uploadDocument(file: File) {
  const body = new FormData()
  body.append('file', file)
  try {
    await request('/upload', { method: 'POST', body })
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new ApiError('This backend cannot take uploads yet. Add the POST /upload endpoint first.')
    }
    throw error
  }
}

/** Deletes the backend's saved answers. */
export async function clearCache() {
  await request('/cache', { method: 'DELETE' })
}
