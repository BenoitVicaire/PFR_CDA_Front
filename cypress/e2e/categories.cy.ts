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

  it("CT-CAT-03 : renomme une catégorie par défaut", () => {
    cy.get('a[aria-label="Modifier Loisirs"]').click()
    cy.get("#name").clear().type("Sorties")
    cy.contains("button", "Enregistrer").click()

    cy.contains("li", "Sorties").should("contain", "par défaut")
    cy.contains("li", "Loisirs").should("not.exist")
  })

  it("CT-CAT-04 : réserve le nom de la catégorie de repli", () => {
    cy.get('a[aria-label="Modifier Divers"]').click()

    cy.get("#name").should("have.attr", "readonly")
    cy.contains("Ce nom est réservé").should("be.visible")
  })

  it("CT-CAT-02 : refuse un nom déjà pris, sans tenir compte de la casse ni des accents", () => {
    createCategory("sante")

    cy.contains("Une catégorie porte déjà ce nom.").should("be.visible")
    cy.location("pathname").should("eq", "/categories/nouvelle")
  })
})
