describe("Opérations : saisie (US-006, EF-B01)", () => {
  beforeEach(() => {
    cy.login()
    cy.navigateTo("Opérations")
    cy.contains("a", "Ajouter").click()
    cy.location("pathname").should("eq", "/operations/nouveau")
  })

  it("CT-OP-01 : enregistre une dépense et l'affiche dans la liste", () => {
    cy.fillOperationForm({ type: "expense", amount: "45.50", category: "Alimentation", label: "Courses Carrefour" })
    cy.contains("button", "Valider").click()

    cy.location("pathname").should("eq", "/operations")
    cy.contains("tr", "Courses Carrefour").within(() => {
      cy.contains("Alimentation")
      cy.contains("45,50")
    })
  })

  it("CT-OP-02 : enregistre un revenu avec le signe et la couleur attendus", () => {
    cy.fillOperationForm({ type: "income", amount: "300", category: "Prime", label: "Prime annuelle" })
    cy.contains("button", "Valider").click()

    cy.contains("tr", "Prime annuelle").within(() => {
      cy.contains("+300,00").should("have.class", "text-success")
    })
  })

  it("CT-OP-03 : refuse un montant égal à zéro", () => {
    cy.fillOperationForm({ amount: "0", category: "Alimentation" })
    cy.contains("button", "Valider").click()

    cy.contains("Le montant doit être supérieur à zéro").should("be.visible")
    cy.location("pathname").should("eq", "/operations/nouveau")
  })

  it("CT-OP-04 : exige le choix d'une catégorie", () => {
    cy.fillOperationForm({ amount: "12" })
    cy.contains("button", "Valider").click()

    cy.contains("Catégorie requise").should("be.visible")
    cy.location("pathname").should("eq", "/operations/nouveau")
  })

  it("CT-OP-05 : accepte une date prévisionnelle dans les 5 ans à venir", () => {
    const futureDate = `${new Date().getFullYear() + 2}-06-15`

    cy.fillOperationForm({ amount: "80", category: "Loisirs", date: futureDate, label: "Voyage prévu" })
    cy.contains("button", "Valider").click()

    // La liste s'ouvre sur le mois en cours : on affiche tous les mois pour retrouver la date future.
    cy.contains("button", /^\S+ \d{4}$/).click()
    cy.contains("button", "Tous les mois").click()
    cy.contains("tr", "Voyage prévu").should("contain", `15/06/${futureDate.slice(0, 4)}`)
  })

  it("CT-OP-20 : refuse une date à plus de 5 ans", () => {
    const tooFar = `${new Date().getFullYear() + 6}-06-15`

    cy.fillOperationForm({ amount: "80", category: "Loisirs", date: tooFar })
    cy.contains("button", "Valider").click()

    cy.contains("La date doit être à 5 ans près d'aujourd'hui").should("be.visible")
    cy.location("pathname").should("eq", "/operations/nouveau")
  })

  it("CT-OP-06 : n'enregistre rien lorsque la saisie est annulée", () => {
    cy.fillOperationForm({ amount: "20", category: "Divers", label: "Saisie annulée" })
    cy.contains("button", "Annuler").click()

    cy.location("pathname").should("eq", "/operations")
    cy.contains("Saisie annulée").should("not.exist")
  })
})

describe("Opérations : catégories selon le type (EF-B01)", () => {
  it("CT-OP-19 : ne propose que les catégories du type choisi et oublie l'ancien choix", () => {
    cy.login()
    cy.navigateTo("Opérations")
    cy.contains("a", "Ajouter").click()
    // Dépense (choix par défaut) : le salaire, qui est un revenu, n'est pas proposé.
    cy.get("#categoryId").click()
    cy.contains('[role="option"]', "Alimentation").should("exist")
    cy.contains('[role="option"]', "Salaire").should("not.exist")
    cy.get('[role="option"]').contains("Alimentation").click()

    cy.contains("label", "Revenus").click()
    cy.get("#categoryId").should("contain", "Sélectionner").click()

    cy.contains('[role="option"]', "Salaire").should("exist")
    cy.contains('[role="option"]', "Alimentation").should("not.exist")
  })
})

describe("Opérations : date par défaut (EF-B01)", () => {
  it("CT-OP-18 : propose la date locale, même juste après minuit", () => {
    // 1er juin 2026 à 00 h 30 heure locale : la date UTC est encore le 31 mai en France.
    cy.clock(new Date(2026, 5, 1, 0, 30).getTime(), ["Date"])
    cy.login()
    cy.navigateTo("Opérations")
    cy.contains("a", "Ajouter").click()

    cy.get("#date").should("have.value", "2026-06-01")
  })
})
