import { FirebaseError } from "firebase/app"
import { describe, expect, it } from "vitest"

import { AuthError } from "@/services/auth-service"
import { toAuthError } from "@/services/firebase/auth-error"

describe("toAuthError", () => {
  it.each([
    ["auth/email-already-in-use", "email-already-in-use"],
    ["auth/invalid-email", "invalid-email"],
    ["auth/weak-password", "weak-password"],
    ["auth/too-many-requests", "too-many-requests"],
    ["auth/invalid-credential", "invalid-credential"],
    ["auth/wrong-password", "invalid-credential"],
    ["auth/user-not-found", "user-not-found"],
  ])("traduit %s", (firebaseCode, code) => {
    const result = toAuthError(new FirebaseError(firebaseCode, firebaseCode))

    expect(result).toBeInstanceOf(AuthError)
    expect(result).toHaveProperty("code", code)
  })

  it("laisse passer les autres erreurs", () => {
    const network = new FirebaseError("auth/network-request-failed", "réseau")
    const other = new Error("autre")

    expect(toAuthError(network)).toBe(network)
    expect(toAuthError(other)).toBe(other)
  })
})
