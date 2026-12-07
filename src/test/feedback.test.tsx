import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { PageSkeleton } from "@/components/PageSkeleton"
import { breakServices, renderApp, selectOption } from "@/test/render-app"

describe("confirmations et chargement (P4-03 § 3 et § 4)", () => {
  // Les services en mémoire répondent trop vite pour saisir l'état dans l'application : on teste le composant.
  it("annonce le chargement aux lecteurs d'écran", () => {
    render(<PageSkeleton rows={2} />)

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…")
  })

  it("confirme l'enregistrement d'une opération", async () => {
    const { user } = await renderApp("/operations/nouveau")

    await user.type(await screen.findByLabelText("Montant"), "12")
    await selectOption(user, "Catégorie", "Transport")
    await user.click(screen.getByRole("button", { name: "Valider" }))

    expect(await screen.findByText("Opération enregistrée.")).toBeInTheDocument()
  })

  it("ne confirme rien quand la suppression échoue", async () => {
    const { user } = await renderApp("/operations")
    await screen.findByText("Page 1 / 1")
    await user.click(screen.getAllByRole("cell").at(-1)!)
    await user.click(await screen.findByRole("button", { name: "Supprimer cette opération" }))

    breakServices()
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Supprimer" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("La suppression a échoué")
    expect(screen.queryByText("Opération supprimée.")).not.toBeInTheDocument()
  })
})
