import { FirebaseError } from "firebase/app"
import { describe, expect, it } from "vitest"

import { toAuthErrorMessage } from "./auth-errors"
import { getRedirectPath } from "./redirect"
import { loginSchema, registerSchema } from "./schemas"

const valid = { email: "a@example.com", password: "MotDePasse1!x", confirmPassword: "MotDePasse1!x", consent: true }

describe("registerSchema (EF-A01)", () => {
  it("accepte un mot de passe conforme", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })

  it.each([
    ["Court1!", "12 caractères minimum"],
    ["MOTDEPASSE1!XX", "Une minuscule"],
    ["motdepasse1!xx", "Une majuscule"],
    ["MotDePasse!!xx", "Un chiffre"],
    ["MotDePasse12xx", "Un caractère spécial"],
  ])("refuse « %s » : %s", (password, message) => {
    const result = registerSchema.safeParse({ ...valid, password, confirmPassword: password })
    expect(result.error?.issues.map((issue) => issue.message)).toContain(message)
  })

  it("exige le consentement et deux mots de passe identiques", () => {
    expect(registerSchema.safeParse({ ...valid, consent: false }).success).toBe(false)
    expect(registerSchema.safeParse({ ...valid, confirmPassword: "autre" }).success).toBe(false)
  })

  it("exige un email valide à la connexion", () => {
    expect(loginSchema.safeParse({ email: "marc", password: "x", rememberMe: true }).success).toBe(false)
  })
})

describe("getRedirectPath (EF-A02)", () => {
  const from = (redirect?: string) => getRedirectPath(new URLSearchParams(redirect ? { redirect } : {}))

  it("suit un chemin interne", () => {
    expect(from("/budgets")).toBe("/budgets")
  })

  it.each([undefined, "https://exemple.test", "//exemple.test", "/\\exemple.test"])(
    "renvoie vers le dashboard pour %s",
    (redirect) => {
      expect(from(redirect)).toBe("/dashboard")
    },
  )
})

describe("toAuthErrorMessage", () => {
  it.each([
    ["auth/email-already-in-use", "register", "Cette adresse email est déjà utilisée."],
    ["auth/invalid-email", "register", "Adresse email invalide."],
    ["auth/weak-password", "register", "Mot de passe trop faible."],
    ["auth/too-many-requests", "login", "Trop de tentatives. Réessayez dans quelques minutes."],
    ["auth/invalid-credential", "login", "Email ou mot de passe incorrect."],
    ["auth/wrong-password", "delete-account", "Mot de passe incorrect."],
    ["auth/user-not-found", "register", "Une erreur est survenue."],
  ] as const)("%s (%s)", (code, context, message) => {
    expect(toAuthErrorMessage(new FirebaseError(code, code), context)).toBe(message)
  })

  it("reste générique pour une erreur inconnue", () => {
    expect(toAuthErrorMessage(new Error("réseau"), "login")).toBe("Une erreur est survenue, réessayez.")
  })
})
