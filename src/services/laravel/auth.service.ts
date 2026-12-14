import { AuthError, type AuthService } from "@/services/auth-service"
import type { User } from "@/types"

import { ApiError, request } from "./client"
import { clearToken, getToken, notify, saveToken, subscribe } from "./session"

interface ApiUser {
  id: number
  name: string
  email: string
  currency: "EUR"
}

function toUser(user: ApiUser): User {
  return { id: String(user.id), email: user.email, displayName: user.name, currency: user.currency }
}

async function fetchUser(): Promise<User> {
  const { data } = await request<{ data: ApiUser }>("GET", "/user")
  return toUser(data)
}

/** Traduit une réponse de l'API en {@link AuthError} ; toute autre erreur est rendue telle quelle. */
function toAuthError(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error
  if (error.status === 429) return new AuthError("too-many-requests")
  if (error.status === 401) return new AuthError("invalid-credential")
  // Le format est déjà vérifié par le formulaire : une erreur sur l'e-mail signale un doublon.
  if (error.errors.token) return new AuthError("invalid-reset-link")
  if (error.errors.email) return new AuthError("email-already-in-use")
  if (error.errors.password) return new AuthError("weak-password")
  return error
}

function rethrowAuthError(error: unknown): never {
  throw toAuthError(error)
}

/** Implémentation de {@link AuthService} sur l'API Laravel (jetons Sanctum). */
export const laravelAuthService: AuthService = {
  onAuthStateChanged(callback) {
    const unsubscribe = subscribe(callback)
    // État initial : un jeton enregistré est vérifié auprès de l'API.
    if (getToken()) {
      fetchUser().then(callback, () => callback(null))
    } else {
      queueMicrotask(() => callback(null))
    }
    return unsubscribe
  },

  // Le compte et ses catégories par défaut sont créés en une transaction côté serveur.
  async register(email, password, displayName) {
    const { token } = await request<{ token: string }>("POST", "/register", {
      name: displayName,
      email,
      password,
    }).catch(rethrowAuthError)
    saveToken(token, true)
    const user = await fetchUser()
    notify(user)
    return user
  },

  async login(email, password, options) {
    const rememberMe = options?.rememberMe !== false
    const { token, user } = await request<{ token: string; user: ApiUser }>("POST", "/login", {
      email,
      password,
      remember_me: rememberMe,
    }).catch(rethrowAuthError)
    saveToken(token, rememberMe)
    notify(toUser(user))
  },

  async logout() {
    try {
      await request("POST", "/logout")
    } finally {
      // La session locale se ferme même si l'API est injoignable.
      clearToken()
      notify(null)
    }
  },

  async updateDisplayName(displayName) {
    await request("PATCH", "/user", { name: displayName })
  },

  async sendPasswordReset(email) {
    await request("POST", "/forgot-password", { email }).catch(rethrowAuthError)
  },

  async resetPassword(email, token, password) {
    await request("POST", "/reset-password", { email, token, password }).catch(rethrowAuthError)
    // Le serveur a fermé toutes les sessions du compte.
    clearToken()
    notify(null)
  },

  async deleteAccount(password) {
    await request("DELETE", "/user", { password }).catch((error: unknown) => {
      // Ici, une erreur sur le mot de passe signifie qu'il est faux, pas trop faible.
      if (error instanceof ApiError && error.errors.password) throw new AuthError("invalid-credential")
      rethrowAuthError(error)
    })
    clearToken()
    notify(null)
  },
}
