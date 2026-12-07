describe("Dashboard : compte neuf (US-017)", () => {
  it("CT-DASH-02 : propose d'ajouter une première opération", () => {
    cy.visit("/inscription")
    cy.get("#email").type("vide@exemple.test")
    cy.get("#password").type("Test-Inscription-2026!", { log: false })
    cy.get("#confirmPassword").type("Test-Inscription-2026!", { log: false })
    cy.get('[role="checkbox"]').click()
    cy.contains("button", "Créer mon compte").click()

    cy.contains("h1", "Tableau de bord").should("be.visible")
    cy.contains("Aucune opération pour l'instant").should("be.visible")
    cy.contains("a", "Ajouter ma première opération").click()
    cy.location("pathname").should("eq", "/operations/new")
  })
})

describe("Dashboard (US-017, EF-F01)", () => {
  beforeEach(() => {
    cy.login()
  })

  it("CT-DASH-01 : change de mois et recalcule les totaux", () => {
    cy.contains("p", /^Revenus$/).next().should("contain", "000,00")
    cy.get('button[aria-label="Mois suivant"]').should("be.disabled")

    cy.get('button[aria-label="Mois précédent"]').click()

    cy.contains("p", /^Revenus$/).next().should("contain", "0,00").and("not.contain", "000,00")
    cy.get('button[aria-label="Mois suivant"]').should("be.enabled")
  })
})
