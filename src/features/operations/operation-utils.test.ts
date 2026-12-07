import { describe, expect, it } from "vitest"

import { operation } from "@/test/factories"

import { formatCents } from "@/lib/format"
import { totalTypeForMonth } from "./operation-utils"

describe("totalTypeForMonth", () => {
  const operations = [
    operation({ amountCents: 1000 }),
    operation({ amountCents: 250 }),
    operation({ type: "income", amountCents: 5000 }),
    operation({ amountCents: 999, date: "2026-02-10" }),
    operation({ amountCents: 777, deletedAt: "2026-03-12T10:00:00Z" }),
  ]

  it("additionne un type sur un mois, sans les opérations supprimées", () => {
    expect(totalTypeForMonth(operations, "expense", "2026-03")).toBe(1250)
    expect(totalTypeForMonth(operations, "income", "2026-03")).toBe(5000)
  })

  it("vaut zéro pour un mois sans opération", () => {
    expect(totalTypeForMonth(operations, "expense", "2025-01")).toBe(0)
  })
})

describe("formatCents", () => {
  // Intl sépare les milliers et le symbole par des espaces insécables.
  it("formate des centimes en euros à la française", () => {
    expect(formatCents(123456)).toMatch(/^1\s234,56\s€$/)
    expect(formatCents(5)).toMatch(/^0,05\s€$/)
  })
})
