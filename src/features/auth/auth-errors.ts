import { AuthError } from "@/services/auth-service"

export function toAuthErrorMessage(error: unknown, context: "register" | "login" | "delete-account"): string {
  if (error instanceof AuthError) {
    switch (error.code) {
      case "email-already-in-use":
        return "Cette adresse email est déjà utilisée."
      case "invalid-email":
        return "Adresse email invalide."
      case "weak-password":
        return "Mot de passe trop faible."
      case "invalid-reset-link":
        return "Ce lien est invalide ou a expiré. Demandez-en un nouveau."
      case "too-many-requests":
        return "Trop de tentatives. Réessayez dans quelques minutes."
      case "invalid-credential":
      case "user-not-found":
        // L'utilisateur est déjà identifié : seul le mot de passe peut être faux.
        if (context === "delete-account") return "Mot de passe incorrect."
        // EF-A02 : message générique, ne jamais révéler quel champ est faux.
        return context === "login" ? "Email ou mot de passe incorrect." : "Une erreur est survenue."
    }
  }
  return "Une erreur est survenue, réessayez."
}
