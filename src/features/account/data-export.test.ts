import { describe, expect, it } from "vitest"

import { budget, operation } from "@/test/factories"

import { buildDataExport } from "./data-export"

describe("buildDataExport (US-021, EF-G01)", () => {
  it("rassemble le profil et les données, opérations supprimées comprises", () => {
    const user = { id: "u1", email: "a@example.com", displayName: "A", currency: "EUR" as const }
    const operations = [operation({ deletedAt: "2026-03-11T08:00:00Z" })]
    const budgets = [budget()]

    const result = buildDataExport(user, { categories: [], operations, budgets }, new Date("2026-03-15T12:00:00Z"))

    expect(result.meta).toMatchObject({ version: 1, exportedAt: "2026-03-15T12:00:00.000Z" })
    expect(result.profile).toEqual(user)
    expect(result.operations).toEqual(operations)
    expect(result.budgets).toEqual(budgets)
  })
})
