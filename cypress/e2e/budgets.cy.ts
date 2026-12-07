import { expectNoWcagViolations } from "../support/accessibility"

describe("Mois sans budget (US-014, EF-D01)", () => {
  it("CT-BUD-07 : reconduit le mois précédent, puis demande confirmation avant d'écraser", () => {
    cy.login()
    cy.navigateTo("Budgets")
    cy.contains("a", "Modifier").should("be.visible")
    // Le mois suivant le mois en cours : il n'a pas encore de budget.
    const next = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)
    const shortMonths = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Août", "Sep", "Oct", "Nov", "Déc"]
    cy.contains("button", /^\S+ \d{4}$/).click()
    if (next.getMonth() === 0) cy.get('button[aria-label="Année suivante"]').click()
    cy.contains("button", new RegExp(`^${shortMonths[next.getMonth()]}$`)).click()

    cy.contains("button", "Reconduire de").click()

    cy.contains('[role="status"]', "1 budget repris").should("be.visible")
    cy.contains("a", "Modifier").should("be.visible")
    cy.contains("button", "Reconduire de").should("be.disabled")

    // Plafond modifié : la reconduction suivante écraserait, elle demande donc confirmation.
    cy.contains("a", "Modifier").click()
    cy.get("#amount").clear().type("250")
    cy.contains("button", "Enregistrer").click()
    cy.contains("button", /^\S+ \d{4}$/).click()
    if (next.getMonth() === 0) cy.get('button[aria-label="Année suivante"]').click()
    cy.contains("button", new RegExp(`^${shortMonths[next.getMonth()]}$`)).click()
    cy.contains("button", "Reconduire de").click()

    cy.get('[role="alertdialog"]').should("contain", "1 plafond à remplacer")
    cy.contains('[role="alertdialog"] button', "Annuler").click()
    cy.contains(/\/\s250,00\s€/).should("be.visible")
  })

  it("CT-BUD-06 : l'annonce et propose de créer un budget pour ce mois", () => {
    cy.login()
    cy.navigateTo("Budgets")
    cy.contains("a", "Modifier").should("be.visible")
    // Janvier de l'année précédente : aucun budget dans le jeu de démonstration.
    cy.contains("button", /^\S+ \d{4}$/).click()
    cy.get('button[aria-label="Année précédente"]').click()
    cy.contains("button", /^Jan$/).click()

    cy.contains("h2", `Aucun budget pour janvier ${new Date().getFullYear() - 1}`).should("be.visible")
    cy.contains("a", "Créer un budget pour ce mois").click()
    cy.get("button#month").should("contain", `janvier ${new Date().getFullYear() - 1}`)
  })
})

describe("Budgets (US-014, US-016)", () => {
  beforeEach(() => {
    cy.login()
  })

  it("CT-BUD-03 : n'affiche aucune alerte tant qu'aucun budget n'est dépassé", () => {
    cy.navigateTo("Budgets")
    cy.contains("restants").should("be.visible")

    cy.contains("en dépassement").should("not.exist")
  })

  it("CT-BUD-05 : refuse un second budget pour la même catégorie et le même mois", () => {
    cy.navigateTo("Budgets")
    cy.contains("a", "Ajouter un budget").click()
    cy.selectOption("#categoryId", "Alimentation")
    cy.get("#amount").type("50")
    cy.contains("button", "Valider").click()

    cy.contains("Un budget existe déjà").should("be.visible")
    cy.location("pathname").should("eq", "/budgets/nouveau")
  })

  it("CT-BUD-04 : détaille les dépassements dans une fenêtre titrée et accessible", () => {
    cy.navigateTo("Opérations")
    cy.contains("a", "Ajouter").click()
    cy.fillOperationForm({ type: "expense", amount: "120", category: "Alimentation" })
    cy.contains("button", "Valider").click()
    cy.navigateTo("Budgets")
    cy.contains("button", "1 catégorie en dépassement").click()

    cy.get('[role="dialog"]').within(() => {
      cy.contains("h2", "Alertes de budget")
      cy.contains("tr", "Alimentation").should("contain", "120 %")
      cy.contains("À surveiller").should("not.exist")
    })
    expectNoWcagViolations()
  })
})
