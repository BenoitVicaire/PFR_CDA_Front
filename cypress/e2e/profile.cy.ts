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
