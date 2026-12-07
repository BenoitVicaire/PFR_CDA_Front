import { screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { formatMonth, shiftMonth, toLocalMonth } from "@/lib/date"
import * as download from "@/lib/download"

import { breakServices, renderApp, selectOption } from "./render-app"

const rows = () => within(screen.getAllByRole("rowgroup")[1]).getAllByRole("row")

describe("tableau de bord (US-017, EF-F01)", () => {
  it("change de mois", async () => {
    const { user } = await renderApp("/dashboard")

    await user.click(await screen.findByRole("button", { name: "Mois précédent" }))

    const previous = formatMonth(shiftMonth(toLocalMonth(), -1))
    expect(screen.getAllByText(new RegExp(previous, "i")).length).toBeGreaterThan(0)
    expect(screen.getByRole("button", { name: "Mois suivant" })).toBeEnabled()
  })

  it("signale un chargement impossible", async () => {
    breakServices()
    await renderApp("/dashboard")

    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger le tableau de bord.")
  })
})

describe("liste des opérations (US-009, EF-B03)", () => {
  it("ouvre le mois en cours puis filtre, trie et pagine tout l'historique", async () => {
    const { user } = await renderApp("/operations")
    await screen.findByText("Page 1 / 1")
    expect(rows()).toHaveLength(2)

    await user.click(screen.getByRole("button", { name: /\d{4}$/ }))
    await user.click(await screen.findByRole("button", { name: "Tous les mois" }))
    expect(rows()).toHaveLength(25)
    await user.click(screen.getByRole("button", { name: "Suivant" }))
    expect(screen.getByText("Page 2 / 2")).toBeInTheDocument()

    await selectOption(user, "Filtrer par type", "Revenus")
    expect(rows()).toHaveLength(2)
    await selectOption(user, "Filtrer par catégorie", "Salaire")
    await selectOption(user, "Trier les opérations", "Montant (croissant)")
    expect(rows()[0]).toHaveTextContent("+1")
  })
})

describe("autres écrans", () => {
  it("liste les 12 catégories par défaut (EF-C02)", async () => {
    await renderApp("/categories")

    expect(await screen.findAllByRole("listitem")).toHaveLength(12)
  })

  it("exporte les données (US-021)", async () => {
    const spy = vi.spyOn(download, "downloadJson").mockImplementation(() => {})
    const { user } = await renderApp("/profil")

    await user.click(await screen.findByRole("button", { name: "Exporter au format JSON" }))

    expect(spy).toHaveBeenCalledWith(
      expect.stringMatching(/^budget-perso-export-.*\.json$/),
      expect.objectContaining({ profile: expect.objectContaining({ displayName: "Marc" }) }),
    )
  })

  it.each([
    ["/mentions-legales", "Mentions légales"],
    ["/politique-confidentialite", "Politique de confidentialité"],
    ["/adresse-inconnue", "Page introuvable"],
    ["/erreur", "Une erreur est survenue"],
  ])("affiche %s sans compte", async (path, title) => {
    await renderApp(path, { loggedIn: false })

    expect(await screen.findByRole("heading", { level: 1, name: title })).toBeInTheDocument()
  })

  it("se déconnecte (US-003)", async () => {
    const { router, user } = await renderApp("/dashboard")

    await user.click(await screen.findByRole("button", { name: "Déconnexion" }))

    await vi.waitFor(() => expect(router.state.location.pathname).toBe("/connexion"))
  })
})
