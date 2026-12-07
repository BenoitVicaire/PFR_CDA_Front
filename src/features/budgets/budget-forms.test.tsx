import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { toLocalMonth } from "@/lib/date"
import { firebaseBudgetService } from "@/services/memory/budget.service"
import { firebaseOperationService } from "@/services/memory/operation.service"
import { DEMO_USER } from "@/services/memory/seed"
import { renderApp, selectOption } from "@/test/render-app"

const budgets = () => firebaseBudgetService.list(DEMO_USER.id)

describe("création d'un budget (US-014, EF-D01)", () => {
  it("enregistre le plafond en centimes pour le mois en cours", async () => {
    const { user } = await renderApp("/budgets/nouveau")

    await selectOption(user, "Catégorie", "Transport")
    await user.type(screen.getByLabelText("Montant"), "150.5")
    await user.click(screen.getByRole("button", { name: "Valider" }))

    await screen.findByRole("heading", { name: "Budgets" })
    expect(await budgets()).toContainEqual(expect.objectContaining({ capCents: 15050, month: toLocalMonth() }))
  })

  it("refuse un second budget pour la même catégorie et le même mois", async () => {
    const { user } = await renderApp("/budgets/nouveau")

    await selectOption(user, "Catégorie", "Alimentation")
    await user.type(screen.getByLabelText("Montant"), "50")
    await user.click(screen.getByRole("button", { name: "Valider" }))

    expect(await screen.findByText(/Un budget existe déjà/)).toBeInTheDocument()
    expect(await budgets()).toHaveLength(1)
  })

  it("exige une catégorie et un montant", async () => {
    const { user } = await renderApp("/budgets/nouveau")

    await user.click(await screen.findByRole("button", { name: "Valider" }))

    expect(await screen.findByText("Catégorie requise")).toBeInTheDocument()
    expect(screen.getByText("Le montant doit être supérieur à zéro")).toBeInTheDocument()
  })
})

describe("modification et suppression d'un budget (US-015)", () => {
  async function openEdit() {
    const [budget] = await budgets()
    return renderApp(`/budgets/${budget.id}/modifier`)
  }

  it("ne laisse modifier que le montant", async () => {
    const { user } = await openEdit()

    const amount = await screen.findByLabelText("Montant")
    expect(screen.getByRole("combobox", { name: "Catégorie" })).toBeDisabled()
    await user.clear(amount)
    await user.type(amount, "300")
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))

    await screen.findByRole("heading", { name: "Budgets" })
    expect((await budgets())[0].capCents).toBe(30000)
  })

  it("supprime le budget après confirmation", async () => {
    const { user } = await openEdit()

    await user.click(await screen.findByRole("button", { name: "Supprimer ce budget" }))
    const dialog = await screen.findByRole("alertdialog")
    await user.click(within(dialog).getByRole("button", { name: "Supprimer" }))

    await screen.findByRole("heading", { name: "Budgets" })
    expect(await budgets()).toHaveLength(0)
  })
})

describe("liste des budgets (US-016, EF-E01)", () => {
  it("signale un dépassement avec le détail", async () => {
    const [budget] = await budgets()
    await firebaseOperationService.create(DEMO_USER.id, {
      type: "expense",
      amountCents: 12000,
      date: `${toLocalMonth()}-01`,
      label: null,
      categoryId: budget.categoryId,
    })
    const { user } = await renderApp("/budgets")

    await user.click(await screen.findByRole("button", { name: /1 catégorie en dépassement/ }))

    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByText("120 %")).toBeInTheDocument()
  })
})
