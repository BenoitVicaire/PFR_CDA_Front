describe("Pages 404 et erreur (ENF-F03)", () => {
  it("CT-ERR-05 : une adresse inconnue propose de revenir à l'accueil", () => {
    cy.visit("/cette-page-nexiste-pas")

    cy.contains("h1", "Page introuvable").should("be.visible")
    cy.contains("a", "Revenir à l'accueil").click()
    cy.location("pathname").should("eq", "/")
  })

  it("CT-ERR-06 : un plantage à l'affichage montre la page d'erreur", () => {
    cy.login()
    cy.navigateTo("Budgets")
    // La page est chargée à la demande : attendre son contenu, sinon elle s'afficherait après la panne
    // simulée et planterait à la place du tableau de bord.
    cy.contains("a", "Modifier").should("be.visible")
    cy.contains("Alimentation").should("be.visible")
    cy.on("uncaught:exception", () => false)
    // Simule un bug de rendu : le formatage du mois, utilisé par le tableau de bord, lève une exception.
    cy.window().then((window) => {
      cy.stub((window as unknown as { Date: DateConstructor }).Date.prototype, "toLocaleDateString").throws(
        new Error("Panne de rendu simulée"),
      )
    })
    cy.navigateTo("Dashboard")

    cy.contains("h1", "Une erreur est survenue").should("be.visible")
    cy.contains("button", "Réessayer").should("be.visible")
    cy.contains("a", "Revenir à l'accueil").should("have.attr", "href", "/")
  })
})
