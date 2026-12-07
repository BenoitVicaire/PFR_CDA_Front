import type { Budget, Category, Operation, User } from "@/types"

// US-021, EF-G01 : structure décrite dans docs/export-donnees.md ; changer `version` si elle évolue.
export function buildDataExport(
  user: User,
  data: { categories: Category[]; operations: Operation[]; budgets: Budget[] },
  now: Date = new Date(),
) {
  return {
    meta: {
      application: "Budget Perso",
      version: 1,
      exportedAt: now.toISOString(),
      amountUnit: "centimes d'euro",
    },
    profile: user,
    categories: data.categories,
    // Les opérations supprimées sont incluses : elles sont toujours enregistrées, avec leur `deletedAt`.
    operations: data.operations,
    budgets: data.budgets,
  }
}
