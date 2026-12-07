import { describe, expect, it } from "vitest"

import { findMatch, normalizeText } from "./text"

describe("recherche dans les libellés (EF-B04)", () => {
  it("ignore la casse et les accents", () => {
    expect(normalizeText("Épicerie À CÔTÉ")).toBe("epicerie a cote")
  })

  it.each([
    ["Courses à l'Épicerie", "epicerie", "Épicerie"],
    ["Abonnement cinéma", "CINE", "ciné"],
    ["Loyer", " loy ", "Loy"],
  ])("trouve dans « %s » la recherche « %s »", (text, query, expected) => {
    const [start, end] = findMatch(text, query)!
    expect(text.slice(start, end)).toBe(expected)
  })

  it("reste juste quand les accents sont enregistrés séparément", () => {
    const decomposed = "Café noir".normalize("NFD")
    const [start, end] = findMatch(decomposed, "noir")!
    expect(decomposed.normalize("NFC").slice(start, end)).toBe("noir")
  })

  it.each(["", "   ", "absent"])("ne trouve rien pour « %s »", (query) => {
    expect(findMatch("Loyer", query)).toBeNull()
  })
})
