import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { formatMonth, toLocalMonth } from "@/lib/date"
import { firebaseOperationService } from "@/services/memory/operation.service"
import { DEMO_USER } from "@/services/memory/seed"
import { breakServices, renderApp } from "@/test/render-app"
import { operation } from "@/test/factories"

import { getBalanceHistory } from "./dashboard-utils"

describe("getBalanceHistory (US-018, EF-F02)", () => {
  it("donne 12 mois, de l'ancien au récent, avec revenus moins dépenses", () => {
    const history = getBalanceHistory(
      [
        operation({ type: "income", amountCents: 5000, date: "2026-02-01" }),
        operation({ amountCents: 7000, date: "2026-02-15" }),
        operation({ amountCents: 900, date: "2025-03-31" }),
        operation({ amountCents: 400, date: "2025-02-28" }),
        operation({ amountCents: 1, date: "2026-02-20", deletedAt: "2026-02-21T08:00:00Z" }),
      ],
      "2026-02",
    )

    expect(history).toHaveLength(12)
    expect(history[0]).toEqual({ month: "2025-03", cents: -900 })
    expect(history[11]).toEqual({ month: "2026-02", cents: -2000 })
  })
})

describe("page Statistiques", () => {
  it("liste le solde de chaque mois, le plus récent d'abord", async () => {
    await renderApp("/statistiques")

    const table = await screen.findByRole("table", { name: "Solde par mois" })
    const rows = within(table).getAllByRole("row")

    expect(rows).toHaveLength(13)
    expect(rows[1]).toHaveTextContent(formatMonth(toLocalMonth()))
    expect(rows[1].textContent).toMatch(/\+1\s200,00/)
  })

  it("classe les 5 plus grosses catégories du mois (US-020, EF-F04)", async () => {
    // Six catégories de dépenses en plus du loyer : la plus petite sort du classement.
    for (let index = 1; index <= 6; index++) {
      await firebaseOperationService.create(DEMO_USER.id, {
        type: "expense",
        amountCents: index * 1000,
        date: `${toLocalMonth()}-01`,
        label: null,
        categoryId: `cat-${index}`,
      })
    }
    await renderApp("/statistiques")

    const section = (await screen.findByRole("heading", { name: "Top 5 des dépenses" })).parentElement!
    const items = within(section).getAllByRole("listitem")

    expect(items).toHaveLength(5)
    expect(within(section).getAllByRole("progressbar")).toHaveLength(5)
  })

  it("signale un chargement impossible", async () => {
    breakServices()
    await renderApp("/statistiques", { loggedIn: true })

    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger les statistiques.")
  })
})
