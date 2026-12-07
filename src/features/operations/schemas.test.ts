import { describe, expect, it } from "vitest"

import { MAX_DATE, MIN_DATE, operationSchema } from "./schemas"

const valid = { type: "expense", amount: "12.50", date: MIN_DATE, categoryId: "cat-1", label: "Courses" }

function errorsFor(overrides: Record<string, unknown>) {
  const result = operationSchema.safeParse({ ...valid, ...overrides })
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe("operationSchema (EF-B01)", () => {
  it("accepte une saisie correcte et convertit le montant en nombre", () => {
    expect(operationSchema.parse(valid).amount).toBe(12.5)
  })

  it.each(["0", "-5", ""])("refuse le montant « %s »", (amount) => {
    expect(errorsFor({ amount })).toContain("Le montant doit être supérieur à zéro")
  })

  it("refuse plus de 2 décimales", () => {
    expect(errorsFor({ amount: "1.234" })).toEqual(["2 décimales maximum"])
  })

  it("accepte les deux bornes de date", () => {
    expect(errorsFor({ date: MIN_DATE })).toEqual([])
    expect(errorsFor({ date: MAX_DATE })).toEqual([])
  })

  it.each(["1990-01-01", "2999-01-01", "202026-01-01"])("refuse la date %s", (date) => {
    expect(errorsFor({ date })).toEqual(["La date doit être à 5 ans près d'aujourd'hui"])
  })

  it("exige une catégorie et limite le libellé à 200 caractères", () => {
    expect(errorsFor({ categoryId: "" })).toEqual(["Catégorie requise"])
    expect(errorsFor({ label: "x".repeat(201) })).toEqual(["200 caractères maximum"])
  })
})
