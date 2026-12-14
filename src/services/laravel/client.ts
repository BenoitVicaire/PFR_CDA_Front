// Appels HTTP à l'API Laravel : JSON, jeton Bearer et erreurs typées.
import { clearToken, getToken, notify } from "./session"

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api"

/** Réponse en erreur de l'API (4xx ou 5xx). */
export class ApiError extends Error {
  readonly status: number
  /** Erreurs de validation (422), par champ. */
  readonly errors: Record<string, string[]>

  constructor(status: number, errors: Record<string, string[]> = {}) {
    super(`Erreur API ${status}`)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}

type Method = "GET" | "POST" | "PATCH" | "DELETE"

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    // Jeton expiré ou révoqué : la session se ferme.
    if (response.status === 401 && token) {
      clearToken()
      notify(null)
    }
    const payload = (await response.json().catch(() => null)) as { errors?: Record<string, string[]> } | null
    throw new ApiError(response.status, payload?.errors)
  }

  return (response.status === 204 ? undefined : await response.json()) as T
}

/** Fonctionnalité dont les routes n'existent pas encore côté API. */
export function notAvailable(issue: string): Promise<never> {
  return Promise.reject(new Error(`Pas encore disponible avec l'API Laravel (${issue})`))
}
