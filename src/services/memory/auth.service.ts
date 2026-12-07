import { FirebaseError } from "firebase/app"

import { seedDefaultCategories } from "@/features/categories/seed-default-categories"
import type { AuthService } from "@/services/auth-service"
import type { User } from "@/types"

import { firebaseCategoryService } from "./category.service"
import { DEMO_USER } from "./seed"
import { deleteUserData, nextId } from "./store"

interface Account {
  user: User
  password: string
}

const DEMO_ACCOUNT: Account = {
  password: DEMO_USER.password,
  user: { id: DEMO_USER.id, email: DEMO_USER.email, displayName: DEMO_USER.displayName, currency: "EUR" },
}

const accounts = new Map<string, Account>([[DEMO_USER.email, DEMO_ACCOUNT]])

const listeners = new Set<(user: User | null) => void>()
let currentUser: User | null = null

function setCurrentUser(user: User | null) {
  currentUser = user
  listeners.forEach((listener) => listener(user))
}

/** Déconnecte et ne garde que le compte de démonstration, entre deux tests unitaires. */
export function resetAccounts() {
  accounts.clear()
  accounts.set(DEMO_USER.email, DEMO_ACCOUNT)
  setCurrentUser(null)
}

/**
 * Implémentation en mémoire de {@link AuthService} pour les tests de bout en bout.
 * Le compte de démonstration est défini dans `seed.ts`. Les erreurs reprennent les codes Firebase
 * pour que `toAuthErrorMessage` produise les mêmes messages qu'en production.
 */
export const firebaseAuthService: AuthService = {
  onAuthStateChanged(callback) {
    listeners.add(callback)
    queueMicrotask(() => callback(currentUser))
    return () => {
      listeners.delete(callback)
    }
  },

  async register(email, password, displayName) {
    if (accounts.has(email)) {
      throw new FirebaseError("auth/email-already-in-use", "Email already in use")
    }
    const user: User = { id: nextId("user"), email, displayName, currency: "EUR" }
    accounts.set(email, { user, password })
    // Comme Firebase : l'utilisateur est connecté dès la création du compte, avant les catégories.
    setCurrentUser(user)
    try {
      await seedDefaultCategories(firebaseCategoryService, user.id)
    } catch (error) {
      accounts.delete(email)
      setCurrentUser(null)
      throw error
    }
    return user
  },

  async login(email, password) {
    const account = accounts.get(email)
    if (!account || account.password !== password) {
      throw new FirebaseError("auth/invalid-credential", "Invalid credential")
    }
    setCurrentUser(account.user)
  },

  async logout() {
    setCurrentUser(null)
  },

  async updateDisplayName(displayName) {
    if ((window as Window & { e2eFailServices?: boolean }).e2eFailServices) throw new Error("Panne simulée")
    const account = currentUser ? accounts.get(currentUser.email) : undefined
    if (!account) throw new Error("Aucun utilisateur connecté")
    // Comme Firebase, sans prévenir les abonnés. Copie : le compte de démonstration reste intact.
    currentUser = { ...account.user, displayName }
    accounts.set(currentUser.email, { ...account, user: currentUser })
  },

  async sendPasswordReset(email) {
    // Aucun e-mail en mémoire ; comme Firebase, une adresse inconnue est signalée par un code d'erreur.
    if ((window as Window & { e2eFailServices?: boolean }).e2eFailServices) throw new Error("Panne simulée")
    if (!accounts.has(email)) throw new FirebaseError("auth/user-not-found", "User not found")
  },

  async deleteAccount(password) {
    const account = currentUser ? accounts.get(currentUser.email) : undefined
    if (!account || account.password !== password) {
      throw new FirebaseError("auth/invalid-credential", "Invalid credential")
    }
    deleteUserData(account.user.id)
    accounts.delete(account.user.email)
    setCurrentUser(null)
  },
}
