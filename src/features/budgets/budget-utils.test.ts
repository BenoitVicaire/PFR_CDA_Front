import { describe, expect, it } from "vitest"

import { budget, operation } from "@/test/factories"

import { getSpentCents, getStatus, groupBudgetsByAlert } from "./budget-utils"

describe("getSpentCents", () => {
  it("ne compte que les dépenses de la catégorie et du mois, supprimées exclues", () => {
    const operations = [
      operation({ amountCents: 3000 }),
      operation({ amountCents: 1 }),
      operation({ type: "income", amountCents: 500 }),
      operation({ categoryId: "transport", amountCents: 500 }),
      operation({ date: "2026-04-01", amountCents: 500 }),
      operation({ deletedAt: "2026-03-11T08:00:00Z", amountCents: 500 }),
    ]

    expect(getSpentCents(budget(), operations)).toBe(3001)
  })
})

describe("getStatus (US-016, EF-E01)", () => {
  it.each([
    [0, "ok"],
    [7999, "ok"],
    [8000, "warning"],
    [10000, "warning"],
    [10001, "over"],
  ])("%i centimes sur 10 000 : %s", (spent, status) => {
    expect(getStatus(spent, 10000)).toBe(status)
  })
})

describe("groupBudgetsByAlert", () => {
  it("sépare les dépassements des budgets à surveiller et ignore les autres", () => {
    const over = budget({ categoryId: "food", capCents: 1000 })
    const warning = budget({ categoryId: "transport", capCents: 1000 })
    const ok = budget({ categoryId: "leisure", capCents: 1000 })
    const operations = [
      operation({ categoryId: "food", amountCents: 1500 }),
      operation({ categoryId: "transport", amountCents: 900 }),
      operation({ categoryId: "leisure", amountCents: 100 }),
    ]

    expect(groupBudgetsByAlert([over, warning, ok], operations)).toEqual({ over: [over], warning: [warning] })
  })
})
