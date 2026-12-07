import { shiftMonth } from "@/lib/date"
import { isActive, totalTypeForMonth } from "@/features/operations/operation-utils"
import type { Category } from "@/types"
import type { Operation, YearMonth } from "@/types"

/** Solde net (revenus − dépenses) de chacun des `count` mois qui finissent à `endMonth`, du plus ancien au plus récent. */
export function getBalanceHistory(operations: Operation[], endMonth: YearMonth, count = 12) {
  return Array.from({ length: count }, (_, index) => {
    const month = shiftMonth(endMonth, index - count + 1) as YearMonth
    return {
      month,
      cents: totalTypeForMonth(operations, "income", month) - totalTypeForMonth(operations, "expense", month),
    }
  })
}

/** Les `count` opérations les plus récentes d'un mois, supprimées exclues. Fonction pure. */
export function getRecentOperations(operations: Operation[], month: YearMonth, count = 5): Operation[] {
  return operations
    .filter((operation) => isActive(operation) && operation.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, count)
}

/** Les dépenses d'un mois par catégorie, avec de quoi les afficher : nom, couleur et part du total. */
export function getCategoryShares(operations: Operation[], month: YearMonth, categoryById: Map<string, Category>) {
  const expenses = getExpensesByCategory(operations, month)
  const total = expenses.reduce((sum, expense) => sum + expense.cents, 0)
  return expenses.map((expense) => {
    const category = categoryById.get(expense.categoryId)
    return {
      ...expense,
      name: category?.name ?? "Catégorie inconnue",
      color: category ? `var(--${category.color})` : "var(--muted-foreground)",
      percent: Math.round((expense.cents / total) * 100),
    }
  })
}

/** Total des dépenses d'un mois par catégorie, de la plus lourde à la plus légère. Fonction pure. */
export function getExpensesByCategory(operations: Operation[], month: YearMonth) {
  const totals = new Map<string, number>()
  for (const operation of operations) {
    if (!isActive(operation) || operation.type !== "expense" || !operation.date.startsWith(month)) continue
    totals.set(operation.categoryId, (totals.get(operation.categoryId) ?? 0) + operation.amountCents)
  }
  return [...totals].map(([categoryId, cents]) => ({ categoryId, cents })).sort((a, b) => b.cents - a.cents)
}
