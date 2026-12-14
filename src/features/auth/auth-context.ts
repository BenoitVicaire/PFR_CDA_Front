import { createContext } from "react"

import type { User } from "@/types"

export interface AuthContextValue {
  user: User | null
  loading: boolean
  /** true pendant l'inscription : le compte est connecté mais pas encore prêt. */
  registering: boolean
  /** true après la suppression du compte, jusqu'à la prochaine connexion. */
  accountDeleted: boolean
  deleteAccount: (password: string) => Promise<void>
  login: (email: string, password: string, options?: { rememberMe?: boolean }) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>
  updateDisplayName: (displayName: string) => Promise<void>
  sendPasswordReset: (email: string) => Promise<void>
  resetPassword: (email: string, token: string, password: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
