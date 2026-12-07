import { toLocalDate } from "../../src/lib/date"
import { DEMO_USER } from "../../src/services/memory/seed"

describe("Profil : export des données (US-021, EF-G01)", () => {
  beforeEach(() => {
    cy.login()
    cy.contains("header a", "Profil").click()
  })

  it("CT-PRF-01 : télécharge le profil, les catégories, les opérations et les budgets", () => {
    cy.contains("button", "Exporter au format JSON").click()

    cy.readFile(`cypress/downloads/budget-perso-export-${toLocalDate()}.json`).then((file) => {
      expect(file.meta.version).to.eq(1)
      expect(file.profile.email).to.eq(DEMO_USER.email)
      expect(file.profile).not.to.have.property("password")
      expect(file.categories).to.have.length(12)
      expect(file.operations).to.have.length(30)
      expect(file.budgets).to.have.length(1)
    })
  })

  it("CT-PRF-02 : signale un export impossible", () => {
    cy.window().then((window) => {
      ;(window as Window & { e2eFailServices?: boolean }).e2eFailServices = true
    })
    cy.contains("button", "Exporter au format JSON").click()

    cy.get('[role="alert"]').should("contain", "L'export a échoué")
  })
})

describe("Profil : suppression du compte (US-005, EF-A05)", () => {
  beforeEach(() => {
    cy.login()
    cy.contains("header a", "Profil").click()
    cy.contains("button", "Supprimer mon compte").click()
  })

  function confirmWith(password: string) {
    cy.get("#delete-password").type(password, { log: false })
    cy.contains("button", "Supprimer définitivement").click()
  }

  it("CT-PRF-03 : refuse un mot de passe incorrect", () => {
    confirmWith("MauvaisMdp1!")

    cy.get('[role="alertdialog"]').should("contain", "Mot de passe incorrect.")
    cy.location("pathname").should("eq", "/profil")
  })

  it("CT-PRF-04 : supprime le compte, ferme la session et empêche la reconnexion", () => {
    confirmWith(DEMO_USER.password)

    cy.location("pathname").should("eq", "/connexion")
    cy.location("search").should("eq", "")
    cy.get('[role="status"]').should("contain", "supprimés")

    cy.get("#email").type(DEMO_USER.email)
    cy.get("#password").type(DEMO_USER.password, { log: false })
    cy.contains("button", "Se connecter").click()
    cy.contains("Email ou mot de passe incorrect.").should("be.visible")
  })

  it("CT-PRF-05 : annuler ne supprime rien", () => {
    cy.contains("button", "Annuler").click()

    cy.get('[role="alertdialog"]').should("not.exist")
    cy.location("pathname").should("eq", "/profil")
  })
})

describe("Informations du profil", () => {
  it("CT-PRF-06 : change le nom d'affichage, visible aussitôt sur le dashboard", () => {
    cy.login()
    cy.navigateTo("Dashboard")
    cy.contains("Bonjour Marc").should("be.visible")
    cy.contains("header a", "Profil").click()

    cy.get("#currency").should("have.attr", "readonly")
    cy.get("#displayName").clear().type("Camille")
    cy.contains("button", "Enregistrer").click()
    cy.contains("Profil mis à jour.").should("be.visible")
    cy.navigateTo("Dashboard")

    cy.contains("Bonjour Camille").should("be.visible")
  })
})
