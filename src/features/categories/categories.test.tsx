import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { firebaseBudgetService } from "@/services/memory/budget.service"
import { firebaseCategoryService } from "@/services/memory/category.service"
import { firebaseOperationService } from "@/services/memory/operation.service"
import { createDefaultCategories, DEMO_USER } from "@/services/memory/seed"
import { breakServices, renderApp } from "@/test/render-app"

import { CATEGORY_COLORS } from "./category-colors"
import { CATEGORY_ICON_OPTIONS } from "./category-icons"
import { getFallbackCategory, isNameTaken } from "./category-utils"
import { categorySchema } from "./schemas"

const categories = () => firebaseCategoryService.list(DEMO_USER.id)
const byName = async (name: string) => (await categories()).find((category) => category.name === name)

/** Crée une catégorie personnalisée « Escalade » avec une dépense et un budget. */
async function createUsedCategory() {
  await firebaseCategoryService.create(DEMO_USER.id, {
    name: "Escalade",
    type: "expense",
    icon: "dumbbell",
    color: "category-5",
    isDefault: false,
  })
  const category = (await byName("Escalade"))!
  await firebaseOperationService.create(DEMO_USER.id, {
    type: "expense",
    amountCents: 3000,
    date: "2026-03-10",
    label: "Cotisation",
    categoryId: category.id,
  })
  await firebaseBudgetService.create(DEMO_USER.id, { categoryId: category.id, month: "2026-03", capCents: 5000 })
  return category
}

describe("règles des catégories (EF-C01)", () => {
  const defaults = createDefaultCategories()

  it("propose 30 icônes et 12 couleurs distinctes", () => {
    expect(new Set(CATEGORY_ICON_OPTIONS.map((option) => option.id)).size).toBe(30)
    expect(new Set(CATEGORY_COLORS.map((color) => color.id)).size).toBe(12)
  })

  it.each(["Santé", "santé", " SANTE "])("considère « %s » comme déjà pris", (name) => {
    expect(isNameTaken(defaults, name)).toBe(true)
  })

  it("laisse une catégorie garder son propre nom", () => {
    const health = defaults.find((category) => category.name === "Santé")!
    expect(isNameTaken(defaults, "Santé", health.id)).toBe(false)
  })

  it("choisit la catégorie de repli selon le type", () => {
    expect(getFallbackCategory(defaults, "expense")?.name).toBe("Divers")
    expect(getFallbackCategory(defaults, "income")?.name).toBe("Autre revenu")
  })

  it.each([
    ["A", "2 caractères minimum"],
    ["x".repeat(31), "30 caractères maximum"],
  ])("refuse le nom « %s »", (name, message) => {
    const result = categorySchema.safeParse({ name, type: "expense", icon: "car", color: "category-1" })
    expect(result.error?.issues[0].message).toBe(message)
  })
})

describe("création (US-012)", () => {
  it("enregistre le nom, le type, l'icône et la couleur choisis", async () => {
    const { user } = await renderApp("/categories/nouvelle")

    await user.type(await screen.findByLabelText("Nom"), "  Freelance ")
    await user.click(screen.getByRole("radio", { name: "Revenu" }))
    await user.click(screen.getByRole("radio", { name: "Travail" }))
    await user.click(screen.getByRole("radio", { name: "Vert" }))
    await user.click(screen.getByRole("button", { name: "Valider" }))

    await screen.findByRole("heading", { name: "Catégories" })
    expect(await byName("Freelance")).toMatchObject({
      type: "income",
      icon: "briefcase",
      color: "category-2",
      isDefault: false,
    })
  })

  it("refuse un nom déjà utilisé", async () => {
    const { user } = await renderApp("/categories/nouvelle")

    await user.type(await screen.findByLabelText("Nom"), "transport")
    await user.click(screen.getByRole("button", { name: "Valider" }))

    expect(await screen.findByText("Une catégorie porte déjà ce nom.")).toBeInTheDocument()
    expect(await categories()).toHaveLength(12)
  })
})

describe("modification et suppression (US-013)", () => {
  it("renomme sans changer le type", async () => {
    const category = (await byName("Loisirs"))!
    const { user } = await renderApp(`/categories/${category.id}/modifier`)

    const name = await screen.findByLabelText("Nom")
    expect(screen.getByRole("radio", { name: "Revenu" })).toBeDisabled()
    await user.clear(name)
    await user.type(name, "Sorties")
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))

    await screen.findByRole("heading", { name: "Catégories" })
    expect(await byName("Sorties")).toMatchObject({ type: "expense", isDefault: true })
  })

  it("réaffecte les opérations à « Divers » et supprime les budgets", async () => {
    const category = await createUsedCategory()
    const { user } = await renderApp(`/categories/${category.id}/modifier`)

    await user.click(await screen.findByRole("button", { name: "Supprimer cette catégorie" }))
    const dialog = await screen.findByRole("alertdialog")
    expect(dialog).toHaveTextContent("1 opération à réaffecter vers « Divers » et 1 budget à supprimer.")
    await user.click(within(dialog).getByRole("button", { name: "Supprimer" }))

    await screen.findByRole("heading", { name: "Catégories" })
    const fallback = (await byName("Divers"))!
    const operations = await firebaseOperationService.list(DEMO_USER.id)
    expect(operations.find((item) => item.label === "Cotisation")?.categoryId).toBe(fallback.id)
    expect(await firebaseBudgetService.list(DEMO_USER.id, "2026-03")).toHaveLength(0)
    expect(await byName("Escalade")).toBeUndefined()
  })

  it("signale une suppression impossible", async () => {
    const category = await createUsedCategory()
    const { user } = await renderApp(`/categories/${category.id}/modifier`)
    await user.click(await screen.findByRole("button", { name: "Supprimer cette catégorie" }))

    breakServices()
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Supprimer" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("La suppression a échoué")
  })

  it("refuse au niveau du service la suppression d'une catégorie par défaut (EF-C02)", async () => {
    const [first, second] = await categories()

    await expect(firebaseCategoryService.delete(DEMO_USER.id, first.id, second.id)).rejects.toThrow(/par défaut/)
  })

  it("annonce une catégorie introuvable", async () => {
    await renderApp("/categories/inconnue/modifier")

    expect(await screen.findByText("Catégorie introuvable.")).toBeInTheDocument()
  })
})
