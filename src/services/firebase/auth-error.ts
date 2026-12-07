import { FirebaseError } from "firebase/app"

import { AuthError, type AuthErrorCode } from "@/services/auth-service"

const CODES: Record<string, AuthErrorCode> = {
  "auth/email-already-in-use": "email-already-in-use",
  "auth/invalid-email": "invalid-email",
  "auth/weak-password": "weak-password",
  "auth/too-many-requests": "too-many-requests",
  "auth/invalid-credential": "invalid-credential",
  "auth/wrong-password": "invalid-credential",
  "auth/user-not-found": "user-not-found",
}

/** Traduit une erreur Firebase en {@link AuthError} ; toute autre erreur est rendue telle quelle. */
export function toAuthError(error: unknown): unknown {
  const code = error instanceof FirebaseError ? CODES[error.code] : undefined
  return code ? new AuthError(code) : error
}

/** Pour `.catch(rethrowAuthError)` sur un appel au SDK. */
export function rethrowAuthError(error: unknown): never {
  throw toAuthError(error)
}
