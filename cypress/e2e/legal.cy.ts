describe("Liens légaux (US-022, EF-G02)", () => {
  it("CT-LEG-01 : le consentement renvoie vers les deux documents", () => {
    cy.visit("/inscription")

    cy.contains("label a", "mentions légales").should("have.attr", "href", "/mentions-legales")
    cy.contains("label a", "politique de confidentialité").should("have.attr", "href", "/politique-confidentialite")
  })

  it("CT-LEG-02 : le pied de page est présent à la connexion et dans l'espace privé", () => {
    cy.visit("/connexion")
    cy.contains("footer a", "Mentions légales").should("exist")

    cy.login()
    cy.contains("footer a", "Politique de confidentialité").should("exist")
  })
})

describe("Documents légaux (US-022, EF-G02)", () => {
  it("CT-LEG-03 : les mentions légales sont lisibles sans compte", () => {
    cy.visit("/mentions-legales")

    cy.contains("h1", "Mentions légales").should("be.visible")
    cy.contains("h2", "Éditeur").should("be.visible")
    cy.contains("h2", "Hébergement").should("be.visible")
  })

  it("CT-LEG-04 : la politique de confidentialité couvre les points exigés", () => {
    cy.visit("/politique-confidentialite")

    ;["Finalités et base légale", "Durée de conservation", "Vos droits"].forEach((title) => {
      cy.contains("h2", title).should("exist")
    })
    cy.contains("CNIL").should("exist")
  })
})
