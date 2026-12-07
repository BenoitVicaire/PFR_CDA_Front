import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { toLocalDate } from "@/lib/date"
import { firebaseOperationService } from "@/services/memory/operation.service"
import { DEMO_USER } from "@/services/memory/seed"
import { breakServices, renderApp, selectOption } from "@/test/render-app"

const list = () => firebaseOperationService.list(DEMO_USER.id)

describe("saisie d'une opération (US-006, EF-B01)", () => {
  it("enregistre le montant en centimes puis revient à la liste", async () => {
    const { router, user } = await renderApp("/operations/nouveau")

    await user.type(await screen.findByLabelText("Montant"), "12.34")
    await selectOption(user, "Catégorie", "Alimentation")
    await user.type(screen.getByLabelText("Libellé"), "Marché")
    await user.click(screen.getByRole("button", { name: "Valider" }))

    await screen.findByRole("heading", { name: "Opérations" })
    expect(router.state.location.pathname).toBe("/operations")
    expect(await list()).toContainEqual(
      expect.objectContaining({ amountCents: 1234, label: "Marché", type: "expense", date: toLocalDate() }),
    )
  })

  it("affiche les erreurs et n'enregistre rien quand le formulaire est vide", async () => {
    const { user } = await renderApp("/operations/nouveau")

    await user.click(await screen.findByRole("button", { name: "Valider" }))

    expect(await screen.findByText("Le montant doit être supérieur à zéro")).toBeInTheDocument()
    expect(screen.getByText("Catégorie requise")).toBeInTheDocument()
    expect(await list()).toHaveLength(30)
  })

  it("ne propose que les catégories du type choisi", async () => {
    const { user } = await renderApp("/operations/nouveau")

    await user.click(await screen.findByRole("combobox", { name: "Catégorie" }))
    expect(await screen.findByRole("option", { name: "Alimentation" })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: "Salaire" })).not.toBeInTheDocument()
    await user.keyboard("{Escape}")

    await user.click(screen.getByRole("radio", { name: "Revenus" }))
    await user.click(screen.getByRole("combobox", { name: "Catégorie" }))
    expect(await screen.findByRole("option", { name: "Salaire" })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: "Alimentation" })).not.toBeInTheDocument()
  })

  it("signale un enregistrement impossible", async () => {
    const { user } = await renderApp("/operations/nouveau")
    await user.type(await screen.findByLabelText("Montant"), "5")
    await selectOption(user, "Catégorie", "Transport")

    breakServices()
    await user.click(screen.getByRole("button", { name: "Valider" }))

    expect(await screen.findByText("Une erreur est survenue, réessayez.")).toBeInTheDocument()
  })
})

describe("modification et suppression (US-007, US-008, EF-B02)", () => {
  const PATH = "/operations/op-seed-food-1"

  it("préremplit le formulaire et enregistre la modification", async () => {
    const { user } = await renderApp(PATH)

    const amount = await screen.findByLabelText("Montant")
    expect(amount).toHaveValue(11)
    await user.clear(amount)
    await user.type(amount, "20")
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))

    await screen.findByRole("heading", { name: "Opérations" })
    expect(await firebaseOperationService.get(DEMO_USER.id, "op-seed-food-1")).toMatchObject({ amountCents: 2000 })
  })

  it("supprime logiquement après confirmation", async () => {
    const { user } = await renderApp(PATH)

    await user.click(await screen.findByRole("button", { name: "Supprimer cette opération" }))
    const dialog = await screen.findByRole("alertdialog")
    await user.click(within(dialog).getByRole("button", { name: "Supprimer" }))

    await screen.findByRole("heading", { name: "Opérations" })
    const deleted = await firebaseOperationService.get(DEMO_USER.id, "op-seed-food-1")
    expect(deleted?.deletedAt).not.toBeNull()
  })

  it("annonce une opération introuvable", async () => {
    await renderApp("/operations/inconnue")

    expect(await screen.findByText("Opération introuvable.")).toBeInTheDocument()
  })
})
