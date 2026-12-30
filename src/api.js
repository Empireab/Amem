export async function apiRequest(path, options = {}) {
  const configuredApiUrl = import.meta.env.VITE_API_URL
  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  const apiBaseUrl = (configuredApiUrl || (!isLocalHost ? 'https://amem-cha8.onrender.com' : '')).replace(/\/$/, '')
  const response = await fetch(`${apiBaseUrl}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  let payload
  try {
    payload = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(response.ok ? 'The API returned an invalid response.' : `The API request failed (${response.status}).`, { cause: error })
    }
    throw error
  }
  if (!response.ok) {
    const error = new Error(payload.error || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return payload
}
