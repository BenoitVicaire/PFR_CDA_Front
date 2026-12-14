// Jeton Sanctum de l'utilisateur connecté, et abonnés à l'état de connexion.
// « Se souvenir de moi » : localStorage ; sinon sessionStorage (oublié à la fermeture de l'onglet).
import type { User } from "@/types"

const TOKEN_KEY = "budget-perso.token"

const listeners = new Set<(user: User | null) => void>()

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
}

export function saveToken(token: string, remember: boolean) {
  clearToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

export function subscribe(listener: (user: User | null) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function notify(user: User | null) {
  listeners.forEach((listener) => listener(user))
}
