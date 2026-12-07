import type { Operation, OperationType, YearMonth } from "@/types"

/** Une opération supprimée reste enregistrée (EF-B02) : elle ne doit compter nulle part. */
export function isActive(operation: Operation): boolean {
  return !operation.deletedAt
}

/**
 * Somme des montants d'un type d'opération pour un mois, supprimées exclues.
 *
 * @param operations - Le jeu complet d'opérations de l'utilisateur (non filtré)
 * @param type - "income" ou "expense"
 * @param month - Le mois visé, au format "YYYY-MM"
 * @returns Le total en centimes
 */
export function totalTypeForMonth(operations: Operation[], type: OperationType, month: YearMonth): number {
  return operations
    .filter((operation) => isActive(operation) && operation.type === type && operation.date.startsWith(month))
    .reduce((sum, operation) => sum + operation.amountCents, 0)
}
