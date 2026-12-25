const BASE = 'http://localhost:8080/api'

export async function api(url, method = 'GET', body) {
  let res
  try {
    res = await fetch(BASE + url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Backend inaccessible : lancez Spring Boot sur le port 8080')
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) throw new Error(data?.message || data?.error || 'Erreur ' + res.status)
  return data
}
