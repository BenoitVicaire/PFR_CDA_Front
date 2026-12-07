describe("Statistiques", () => {
  beforeEach(() => {
    cy.login()
    cy.navigateTo("Statistiques")
  })

  it("CT-STAT-01 : donne le solde des 12 derniers mois en courbe et en tableau", () => {
    cy.get(".recharts-line-curve").should("be.visible")
    cy.get("table tbody tr").should("have.length", 12)
    // Mois en cours : 2 000 € de salaire moins 800 € de loyer.
    cy.get("table tbody tr").first().invoke("text").should("match", /\+1\s200,00\s€/)
  })
})
