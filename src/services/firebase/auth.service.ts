import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth"

import { seedDefaultCategories } from "@/features/categories/seed-default-categories"
import { auth } from "@/lib/firebase"
import type { AuthService } from "@/services/auth-service"
import { firebaseCategoryService } from "@/services/firebase/category.service"
import { deleteUserData } from "@/services/firebase/user-data"
import type { User } from "@/types"

function toUser(firebaseUser: FirebaseUser): User {
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email ?? "",
    displayName: firebaseUser.displayName ?? "",
    currency: "EUR",
  }
}

export const firebaseAuthService: AuthService = {
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, (firebaseUser) => {
      callback(firebaseUser ? toUser(firebaseUser) : null)
    })
  },

  async register(email, password, displayName) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    try {
      await updateProfile(credential.user, { displayName })
      await seedDefaultCategories(firebaseCategoryService, credential.user.uid)
    } catch (error) {
      // On garde l'erreur d'origine même si la suppression du compte échoue aussi.
      await deleteUser(credential.user).catch(() => {})
      throw error
    }
    return toUser(credential.user)
  },

  async login(email, password, options) {
    const persistence = options?.rememberMe === false ? browserSessionPersistence : browserLocalPersistence
    await setPersistence(auth, persistence)
    await signInWithEmailAndPassword(auth, email, password)
  },

  async logout() {
    await signOut(auth)
  },

  async updateDisplayName(displayName) {
    if (!auth.currentUser) throw new Error("Aucun utilisateur connecté")
    await updateProfile(auth.currentUser, { displayName })
  },

  async sendPasswordReset(email) {
    auth.languageCode = "fr" // e-mail et page de réinitialisation de Firebase en français
    await sendPasswordResetEmail(auth, email)
  },

  async deleteAccount(password) {
    const user = auth.currentUser
    if (!user?.email) throw new Error("Aucun utilisateur connecté")
    // Vérifie le mot de passe avant d'effacer quoi que ce soit ; Firebase exige aussi une connexion récente.
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
    // Les données d'abord : les règles Firestore refusent l'accès une fois le compte supprimé.
    // Si la suite échoue, relancer la suppression suffit.
    await deleteUserData(user.uid)
    await deleteUser(user)
  },
}
