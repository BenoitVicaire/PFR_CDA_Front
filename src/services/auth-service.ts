import type { User } from "@/types"

export interface AuthService {
  onAuthStateChanged(callback: (user: User | null) => void): () => void
  /**
   * Crée le compte, son nom et ses catégories par défaut (US-001, EF-C02).
   * Tout ou rien : en cas d'échec après la création, le compte est supprimé pour pouvoir réessayer.
   */
  register(email: string, password: string, displayName: string): Promise<User>
  login(email: string, password: string, options?: { rememberMe?: boolean }): Promise<void>
  logout(): Promise<void>
  /** Change le nom d'affichage du compte connecté (US-004, EF-A03). */
  updateDisplayName(displayName: string): Promise<void>
  sendPasswordReset(email: string): Promise<void>
  /**
   * Vérifie le mot de passe, supprime toutes les données puis le compte connecté (US-005, EF-A05).
   * L'e-mail de confirmation prévu par EF-A05 demande un serveur : il viendra avec l'API.
   */
  deleteAccount(password: string): Promise<void>
}
