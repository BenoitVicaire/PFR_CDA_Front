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
