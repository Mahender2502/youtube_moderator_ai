const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

async function safeJson(res) {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function apiGet(path) {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, { credentials: 'include' })
  const data = await safeJson(res)
  if (!res.ok) {
    const message = (data && (data.error || data.message)) || `Request failed (${res.status})`
    throw new Error(message)
  }
  return data
}

export async function apiPost(path, body) {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {})
  })
  const data = await safeJson(res)
  if (!res.ok) {
    const message = (data && (data.error || data.message)) || `Request failed (${res.status})`
    throw new Error(message)
  }
  return data
}

export function startOAuth() {
  const url = `${API_BASE}/auth/youtube`
  window.location.assign(url)
}
