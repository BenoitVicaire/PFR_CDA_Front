import type { Operation, YearMonth } from "@/types/operation"

/** Les `count` opérations les plus récentes d'un mois, supprimées exclues. Fonction pure. */
export function getRecentOperations(operations: Operation[], month: YearMonth, count = 5): Operation[] {
  return operations
    .filter((operation) => !operation.deletedAt && operation.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, count)
}

/** Total des dépenses d'un mois par catégorie, de la plus lourde à la plus légère. Fonction pure. */
export function getExpensesByCategory(operations: Operation[], month: YearMonth) {
  const totals = new Map<string, number>()
  for (const operation of operations) {
    if (operation.deletedAt || operation.type !== "expense" || !operation.date.startsWith(month)) continue
    totals.set(operation.categoryId, (totals.get(operation.categoryId) ?? 0) + operation.amountCents)
  }
  return [...totals]
    .map(([categoryId, cents]) => ({ categoryId, cents }))
    .sort((a, b) => b.cents - a.cents)
}
