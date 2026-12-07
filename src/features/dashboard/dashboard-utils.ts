import type { Operation, YearMonth } from "@/types/operation"

/** Les `count` opérations les plus récentes d'un mois, supprimées exclues. Fonction pure. */
export function getRecentOperations(operations: Operation[], month: YearMonth, count = 5): Operation[] {
  return operations
    .filter((operation) => !operation.deletedAt && operation.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, count)
}
