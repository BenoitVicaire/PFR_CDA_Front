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
    cy.location("pathname").should("eq", "/operations/nouveau")
  })
})

describe("Dashboard (US-017, EF-F01)", () => {
  beforeEach(() => {
    cy.login()
  })

  it("CT-DASH-03 : liste les dernières opérations réelles et ouvre leur détail", () => {
    cy.contains("h2", "Dernières opérations")
      .parent()
      .within(() => {
        cy.get("li").should("have.length", 2)
        cy.get("li").first().should("contain", "Loyer")
        cy.contains("a", "Loyer").click()
      })
    cy.location("pathname").should("eq", "/operations/op-seed-rent-current")
  })

  it("CT-DASH-04 : affiche la progression des budgets du mois", () => {
    cy.contains("h2", "Progression des budgets")
      .parent()
      .within(() => {
        cy.get("li").should("have.length", 1).and("contain", "Alimentation").and("contain", "0 %")
        cy.contains("Dans le budget").should("be.visible")
      })

    cy.get('button[aria-label="Mois précédent"]').click()
    cy.contains("Aucun budget pour ce mois.").should("be.visible")
  })

  it("CT-DASH-05 : la légende du camembert ouvre la liste filtrée", () => {
    cy.contains("h2", "Répartition des dépenses").parent().contains("a", "Logement").should("contain", "100 %").click()

    cy.location("pathname").should("eq", "/operations")
    cy.get("tbody tr").should("have.length", 1).and("contain", "Loyer")
  })

  it("CT-DASH-07 : permet d'ajouter une opération depuis l'en-tête", () => {
    cy.contains("header a", "Nouvelle opération").click()

    cy.location("pathname").should("eq", "/operations/nouveau")
  })

  it("CT-DASH-06 : donne les dépenses des 12 derniers mois en texte", () => {
    cy.get("table caption")
      .contains("Dépenses par mois")
      .parent()
      .find("tbody tr")
      .should("have.length", 12)
      .last()
      .should("contain", "800,00")
  })

  it("CT-DASH-01 : change de mois et recalcule les totaux", () => {
    cy.contains("p", /^Revenus$/)
      .next()
      .should("contain", "000,00")
    cy.get('button[aria-label="Mois suivant"]').should("be.disabled")

    cy.get('button[aria-label="Mois précédent"]').click()

    cy.contains("p", /^Revenus$/)
      .next()
      .should("contain", "0,00")
      .and("not.contain", "000,00")
    cy.get('button[aria-label="Mois suivant"]').should("be.enabled")
  })
})
