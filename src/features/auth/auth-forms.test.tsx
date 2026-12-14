import { screen, within } from "@testing-library/react"
import type { UserEvent } from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { DEMO_USER } from "@/services/memory/seed"
import { renderApp } from "@/test/render-app"

async function logIn(user: UserEvent, password: string) {
  await user.type(await screen.findByLabelText("Email"), DEMO_USER.email)
  await user.type(screen.getByLabelText("Mot de passe"), password)
  await user.click(screen.getByRole("button", { name: "Se connecter" }))
}

describe("connexion (US-002, EF-A02)", () => {
  it("renvoie vers la page demandée avant la connexion", async () => {
    const { router, user } = await renderApp("/budgets", { loggedIn: false })

    await logIn(user, DEMO_USER.password)

    await screen.findByRole("heading", { name: "Budgets" })
    expect(router.state.location.pathname).toBe("/budgets")
  })

  it("donne un message générique sur de mauvais identifiants", async () => {
    const { user } = await renderApp("/connexion", { loggedIn: false })

    await logIn(user, "mauvais")

    expect(await screen.findByText("Email ou mot de passe incorrect.")).toBeInTheDocument()
  })

  it("affiche puis masque le mot de passe", async () => {
    const { user } = await renderApp("/connexion", { loggedIn: false })
    const field = await screen.findByLabelText("Mot de passe")

    await user.click(screen.getByRole("button", { name: "Afficher le mot de passe" }))
    expect(field).toHaveAttribute("type", "text")
    await user.click(screen.getByRole("button", { name: "Masquer le mot de passe" }))
    expect(field).toHaveAttribute("type", "password")
  })
})

describe("inscription (US-001, EF-A01)", () => {
  const PASSWORD = "MotDePasse1!x"

  async function fill(user: UserEvent, email: string) {
    await user.type(await screen.findByLabelText("Email"), email)
    await user.type(screen.getByLabelText("Mot de passe"), PASSWORD)
    await user.type(screen.getByLabelText("Confirmer le mot de passe"), PASSWORD)
    await user.click(screen.getByRole("checkbox"))
    await user.click(screen.getByRole("button", { name: /Créer|S'inscrire/ }))
  }

  it("crée le compte et ouvre le tableau de bord vide", async () => {
    const { router, user } = await renderApp("/inscription", { loggedIn: false })

    await fill(user, "nouveau@example.com")

    expect(await screen.findByText("Aucune opération pour l'instant")).toBeInTheDocument()
    expect(router.state.location.pathname).toBe("/dashboard")
  })

  it("refuse une adresse déjà utilisée", async () => {
    const { user } = await renderApp("/inscription", { loggedIn: false })

    await fill(user, DEMO_USER.email)

    expect(await screen.findByText("Cette adresse email est déjà utilisée.")).toBeInTheDocument()
  })
})

describe("suppression du compte (US-005, EF-A05)", () => {
  async function confirm(user: UserEvent, password: string) {
    await user.click(await screen.findByRole("button", { name: "Supprimer mon compte" }))
    const dialog = await screen.findByRole("alertdialog")
    await user.type(within(dialog).getByLabelText("Mot de passe"), password)
    await user.click(within(dialog).getByRole("button", { name: "Supprimer définitivement" }))
  }

  it("reste sur la fenêtre si le mot de passe est faux", async () => {
    const { user } = await renderApp("/profil")

    await confirm(user, "mauvais")

    expect(await screen.findByText("Mot de passe incorrect.")).toBeInTheDocument()
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
  })

  it("supprime le compte et le confirme sur la page de connexion", async () => {
    const { router, user } = await renderApp("/profil")

    await confirm(user, DEMO_USER.password)

    expect(await screen.findByRole("status")).toHaveTextContent("supprimés")
    expect(router.state.location.pathname).toBe("/connexion")
  })
})

describe("nouveau mot de passe (US-003, EF-A04)", () => {
  const PASSWORD = "Nouveau-mdp-123"
  const link = (token: string) => `/mot-de-passe-reset/${token}?email=${encodeURIComponent(DEMO_USER.email)}`

  async function submit(user: UserEvent) {
    await user.type(await screen.findByLabelText("Nouveau mot de passe"), PASSWORD)
    await user.type(screen.getByLabelText("Confirmer le mot de passe"), PASSWORD)
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))
  }

  it("enregistre puis renvoie à la connexion", async () => {
    const { router, user } = await renderApp(link("jeton-valide"), { loggedIn: false })

    await submit(user)

    await screen.findByRole("heading", { name: "Connexion" })
    expect(router.state.location.pathname).toBe("/connexion")
  })

  it("signale un lien périmé", async () => {
    const { user } = await renderApp(link("perime"), { loggedIn: false })

    await submit(user)

    expect(await screen.findByText(/invalide ou a expiré/)).toBeInTheDocument()
  })
})
