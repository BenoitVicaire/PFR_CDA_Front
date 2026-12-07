import { describe, expect, it } from "vitest"

import { DuplicateBudgetError } from "./errors"
import { budgetSchema } from "./schemas"

const valid = { categoryId: "cat-1", month: "2026-03", amount: "100" }

describe("budgetSchema (EF-D01)", () => {
  it("accepte une saisie correcte", () => {
    expect(budgetSchema.parse(valid)).toEqual({ categoryId: "cat-1", month: "2026-03", amount: 100 })
  })

  it.each([
    [{ categoryId: "" }, "Catégorie requise"],
    [{ month: "2026-13" }, "Mois invalide"],
    [{ amount: "0" }, "Le montant doit être supérieur à zéro"],
    [{ amount: "10.005" }, "2 décimales maximum"],
  ])("refuse %o", (overrides, message) => {
    const result = budgetSchema.safeParse({ ...valid, ...overrides })
    expect(result.error?.issues[0].message).toBe(message)
  })

  it("explique comment corriger un doublon", () => {
    expect(new DuplicateBudgetError().message).toMatch(/Un budget existe déjà/)
  })
})
