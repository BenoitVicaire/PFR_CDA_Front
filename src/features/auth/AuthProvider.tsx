import { useEffect, useState, type ReactNode } from "react"

import { firebaseAuthService } from "@/services/firebase/auth.service"
import type { User } from "@/types"

import { AuthContext, type AuthContextValue } from "./auth-context"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [accountDeleted, setAccountDeleted] = useState(false)

  useEffect(() => {
    return firebaseAuthService.onAuthStateChanged((nextUser) => {
      setUser(nextUser)
      setLoading(false)
      if (nextUser) setAccountDeleted(false)
    })
  }, [])

  async function register(email: string, password: string, displayName: string) {
    setRegistering(true)
    try {
      // onAuthStateChanged ne se redéclenche pas quand le nom est ajouté : on le reprend ici.
      setUser(await firebaseAuthService.register(email, password, displayName))
    } finally {
      setRegistering(false)
    }
  }

  async function updateDisplayName(displayName: string) {
    await firebaseAuthService.updateDisplayName(displayName)
    // onAuthStateChanged ne signale pas un changement de nom : l'interface est mise à jour ici (EF-A03).
    setUser((current) => (current ? { ...current, displayName } : current))
  }

  async function deleteAccount(password: string) {
    // Posé avant l'appel : la session se ferme pendant celui-ci, et RequireAuth doit déjà le savoir.
    setAccountDeleted(true)
    try {
      await firebaseAuthService.deleteAccount(password)
    } catch (error) {
      setAccountDeleted(false)
      throw error
    }
  }

  const value: AuthContextValue = {
    accountDeleted,
    deleteAccount,
    user,
    loading,
    registering,
    login: firebaseAuthService.login,
    register,
    logout: firebaseAuthService.logout,
    updateDisplayName,
    sendPasswordReset: firebaseAuthService.sendPasswordReset,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
