import { describe, expect, it } from "vitest"

import { operation } from "@/test/factories"

import { getExpensesByCategory, getRecentOperations } from "./dashboard-utils"

const operations = [
  operation({ id: "a", date: "2026-03-01", amountCents: 100 }),
  operation({ id: "b", date: "2026-03-20", amountCents: 200, categoryId: "housing" }),
  operation({ id: "c", date: "2026-03-10", amountCents: 50 }),
  operation({ id: "income", date: "2026-03-05", type: "income", amountCents: 9000 }),
  operation({ id: "deleted", date: "2026-03-25", deletedAt: "2026-03-26T00:00:00Z" }),
  operation({ id: "other-month", date: "2026-02-25" }),
]

describe("getRecentOperations", () => {
  it("trie du plus récent au plus ancien et limite le nombre", () => {
    expect(getRecentOperations(operations, "2026-03", 3).map((item) => item.id)).toEqual(["b", "c", "income"])
  })

  it("renvoie 5 opérations au maximum par défaut", () => {
    const many = Array.from({ length: 8 }, () => operation())
    expect(getRecentOperations(many, "2026-03")).toHaveLength(5)
  })
})

describe("getExpensesByCategory (US-019)", () => {
  it("cumule les dépenses par catégorie, la plus lourde en premier", () => {
    expect(getExpensesByCategory(operations, "2026-03")).toEqual([
      { categoryId: "housing", cents: 200 },
      { categoryId: "food", cents: 150 },
    ])
  })
})
