describe("Statistiques", () => {
  beforeEach(() => {
    cy.login()
    cy.navigateTo("Statistiques")
  })

  it("CT-STAT-01 : donne le solde des 12 derniers mois en courbe et en tableau", () => {
    cy.get(".recharts-line-curve").should("be.visible")
    cy.get("table tbody tr").should("have.length", 12)
    // Mois en cours : 2 000 € de salaire moins 800 € de loyer.
    cy.get("table tbody tr")
      .first()
      .invoke("text")
      .should("match", /\+1\s200,00\s€/)
  })

  it("CT-STAT-02 : classe les dépenses du mois avec montant, pourcentage et barre", () => {
    cy.contains("h2", "Top 5 des dépenses")
      .parent()
      .within(() => {
        cy.get("ol li").should("have.length", 1).and("contain", "Logement").and("contain", "100 %")
        cy.get('[role="progressbar"]').should("have.attr", "aria-label", "Logement : 100 % des dépenses")
      })
  })
})
