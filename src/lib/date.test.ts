import { describe, expect, it } from "vitest"

import { formatDate, formatMonth, shiftMonth, toLocalDate, toLocalMonth } from "./date"

describe("dates en heure locale", () => {
  it("complète le mois et le jour sur deux chiffres", () => {
    expect(toLocalDate(new Date(2026, 0, 5))).toBe("2026-01-05")
    expect(toLocalMonth(new Date(2026, 0, 5))).toBe("2026-01")
  })

  it("garde la date locale juste après minuit", () => {
    expect(toLocalDate(new Date(2026, 5, 1, 0, 30))).toBe("2026-06-01")
  })

  it.each([
    ["2026-01", -1, "2025-12"],
    ["2026-12", 1, "2027-01"],
    ["2026-03", -11, "2025-04"],
  ])("décale %s de %i mois", (month, delta, expected) => {
    expect(shiftMonth(month, delta)).toBe(expected)
  })

  it("écrit une date au format français", () => {
    expect(formatDate("2026-11-05")).toBe("05/11/2026")
  })

  it("écrit le mois en français", () => {
    expect(formatMonth("2026-11")).toBe("novembre 2026")
  })
})
