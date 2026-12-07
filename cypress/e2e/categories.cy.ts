describe("Catégories (US-012, US-013, EF-C01)", () => {
  beforeEach(() => {
    cy.login()
    cy.navigateTo("Catégories")
  })

  function createCategory(name: string) {
    cy.contains("a", "Créer une catégorie").click()
    cy.get("#name").type(name)
    cy.get('[aria-label="Sport"]').click()
    cy.get('[aria-label="Violet"]').click()
    cy.contains("button", "Créer").click()
  }

  it("CT-CAT-01 : crée une catégorie, proposée ensuite à la saisie d'une opération", () => {
    createCategory("Escalade")

    cy.location("pathname").should("eq", "/categories")
    cy.contains("li", "Escalade").should("contain", "Dépense")
    cy.contains("header a", "Nouvelle opération").click()
    cy.get("#categoryId").click()
    cy.contains('[role="option"]', "Escalade").should("exist")
  })

  it("CT-CAT-02 : refuse un nom déjà pris, sans tenir compte de la casse ni des accents", () => {
    createCategory("sante")

    cy.contains("Une catégorie porte déjà ce nom.").should("be.visible")
    cy.location("pathname").should("eq", "/categories/nouvelle")
  })
})
