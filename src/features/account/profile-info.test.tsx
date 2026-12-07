import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { breakServices, renderApp } from "@/test/render-app"

import { profileSchema } from "./schemas"

describe("nom d'affichage (US-004, EF-A03)", () => {
  it.each([
    ["", false],
    ["   ", false],
    ["M", true],
    ["a".repeat(50), true],
    ["a".repeat(51), false],
  ])("« %s » accepté : %s", (displayName, accepted) => {
    expect(profileSchema.safeParse({ displayName }).success).toBe(accepted)
  })

  async function rename(name: string) {
    const view = await renderApp("/profil")
    const field = await screen.findByLabelText("Nom d'affichage")
    await view.user.clear(field)
    await view.user.type(field, name)
    return view
  }

  it("change le nom partout dès l'enregistrement", async () => {
    const { router, user } = await rename("  Camille  ")

    await user.click(screen.getByRole("button", { name: "Enregistrer" }))
    expect(await screen.findByText("Profil mis à jour.")).toBeInTheDocument()
    await router.navigate("/dashboard")

    expect(await screen.findByText("Bonjour Camille")).toBeInTheDocument()
  })

  it("signale un enregistrement impossible", async () => {
    const { user } = await rename("Camille")

    breakServices()
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))

    expect(await screen.findByText("L'enregistrement a échoué, réessayez.")).toBeInTheDocument()
  })

  it("laisse l'e-mail et la devise en lecture seule", async () => {
    await renderApp("/profil")

    expect(await screen.findByLabelText("Adresse e-mail")).toHaveAttribute("readonly")
    expect(screen.getByLabelText("Devise")).toHaveValue("Euro (EUR)")
    expect(screen.getByLabelText("Devise")).toHaveAttribute("readonly")
  })
})

describe("ancienne adresse des paramètres", () => {
  it("redirige vers le profil", async () => {
    const { router } = await renderApp("/parametres")

    await screen.findByRole("heading", { name: "Profil" })
    expect(router.state.location.pathname).toBe("/profil")
  })
})
