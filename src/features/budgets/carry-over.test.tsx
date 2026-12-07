import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { formatMonth, shiftMonth, toLocalMonth } from "@/lib/date"
import { firebaseBudgetService } from "@/services/memory/budget.service"
import { DEMO_USER } from "@/services/memory/seed"
import { breakServices, renderApp } from "@/test/render-app"
import { budget } from "@/test/factories"

import { planCarryOver } from "./budget-utils"

describe("planCarryOver (US-015, EF-D02)", () => {
  it("ajoute les catégories absentes, remplace les plafonds différents et garde le reste", () => {
    const plan = planCarryOver(
      [
        budget({ categoryId: "food", month: "2025-12", capCents: 100 }),
        budget({ categoryId: "transport", month: "2025-12", capCents: 200 }),
        budget({ categoryId: "housing", month: "2025-12", capCents: 300 }),
        budget({ id: "changed", categoryId: "transport", month: "2026-01", capCents: 999 }),
        budget({ categoryId: "housing", month: "2026-01", capCents: 300 }),
        budget({ categoryId: "leisure", month: "2026-01", capCents: 50 }),
      ],
      "2026-01",
    )

    expect(plan.creations).toEqual([{ categoryId: "food", month: "2026-01", capCents: 100 }])
    expect(plan.updates).toEqual([{ id: "changed", capCents: 200 }])
  })
})

describe("reconduction depuis la liste des budgets", () => {
  const previousMonth = shiftMonth(toLocalMonth(), -1)
  const buttonName = `Reconduire de ${formatMonth(previousMonth)}`
  const currentCaps = async () =>
    (await firebaseBudgetService.list(DEMO_USER.id, toLocalMonth())).map((item) => item.capCents)

  async function openWithPreviousBudget() {
    const [current] = await firebaseBudgetService.list(DEMO_USER.id)
    await firebaseBudgetService.create(DEMO_USER.id, { ...current, month: previousMonth, capCents: 30000 })
    return renderApp("/budgets")
  }

  it("explique pourquoi il n'y a rien à reconduire", async () => {
    await renderApp("/budgets")

    expect(await screen.findByRole("button", { name: buttonName })).toBeDisabled()
    expect(screen.getByText(`Aucun budget en ${formatMonth(previousMonth)} à reconduire.`)).toBeInTheDocument()
  })

  it("n'écrase un plafond qu'après confirmation", async () => {
    const { user } = await openWithPreviousBudget()

    await user.click(await screen.findByRole("button", { name: buttonName }))
    const dialog = await screen.findByRole("alertdialog")
    expect(dialog).toHaveTextContent("1 plafond à remplacer et 0 budget à ajouter")
    expect(await currentCaps()).toEqual([10000])
    await user.click(within(dialog).getByRole("button", { name: "Reconduire" }))

    expect(await screen.findByRole("status")).toHaveTextContent("1 budget repris")
    expect(await currentCaps()).toEqual([30000])
  })

  it("signale un échec sans rien modifier", async () => {
    const { user } = await openWithPreviousBudget()

    await user.click(await screen.findByRole("button", { name: buttonName }))
    breakServices()
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Reconduire" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("La reconduction a échoué")
  })
})
