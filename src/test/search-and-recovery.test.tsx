import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { formatMonth, toLocalMonth } from "@/lib/date"

import { breakServices, renderApp } from "./render-app"

describe("mot de passe oublié (US-003, EF-A04)", () => {
  async function ask(email: string) {
    const { user } = await renderApp("/mot-de-passe-oublie", { loggedIn: false })
    await user.type(await screen.findByLabelText("Email"), email)
    return user
  }

  it.each(["marc@example.com", "inconnu@example.com"])("répond de la même façon pour %s", async (email) => {
    const user = await ask(email)

    await user.click(screen.getByRole("button", { name: "Recevoir le lien" }))

    expect(await screen.findByRole("status")).toHaveTextContent("Si un compte existe pour cette adresse")
  })

  it("signale un envoi impossible", async () => {
    const user = await ask("marc@example.com")

    breakServices()
    await user.click(screen.getByRole("button", { name: "Recevoir le lien" }))

    expect(await screen.findByText("Une erreur est survenue, réessayez.")).toBeInTheDocument()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
})

describe("liste des opérations : recherche et ligne (US-009, US-010)", () => {
  it("cumule la recherche avec le mois et surligne le résultat", async () => {
    const { user } = await renderApp("/operations")
    await screen.findByText("Page 1 / 1")

    await user.type(screen.getByRole("searchbox"), "loyer")

    expect(screen.getAllByText("Loyer", { selector: "mark" }).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Salaire du mois/)).not.toBeInTheDocument()
    expect(screen.getByText("Total des dépenses :", { exact: false })).toHaveTextContent("800,00")
  })

  it("ouvre le détail au clic sur une cellule de la ligne", async () => {
    const { router, user } = await renderApp("/operations")
    await screen.findByText("Page 1 / 1")

    await user.click(screen.getAllByRole("cell").at(-1)!)

    await screen.findByRole("heading", { name: "Modifier l'opération" })
    expect(router.state.location.pathname).toMatch(/^\/operations\/.+/)
  })
})

describe("mois sans budget (US-014)", () => {
  it("l'annonce puis ouvre la création sur ce mois", async () => {
    const { router, user } = await renderApp("/budgets")
    await screen.findByRole("link", { name: "Modifier" })

    await user.click(screen.getByRole("button", { name: /^\S+ \d{4}$/ }))
    await user.click(await screen.findByRole("button", { name: "Année précédente" }))
    await user.click(screen.getByRole("button", { name: "Jan" }))

    const previousJanuary = `${Number(toLocalMonth().slice(0, 4)) - 1}-01`
    await screen.findByRole("heading", { name: `Aucun budget pour ${formatMonth(previousJanuary)}` })
    await user.click(screen.getByRole("link", { name: "Créer un budget pour ce mois" }))

    await screen.findByRole("heading", { name: "Nouveau budget" })
    expect(router.state.location.state).toEqual({ month: previousJanuary })
    expect(screen.getByRole("button", { name: /Mois/ })).toHaveTextContent(formatMonth(previousJanuary))
  })
})
