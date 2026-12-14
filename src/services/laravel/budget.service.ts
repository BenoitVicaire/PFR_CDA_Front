import type { BudgetService } from "@/services/budget-service"

import { notAvailable } from "./client"

// L'API n'a pas encore de routes pour les budgets (#22 à #27) : les lectures renvoient du vide
// pour que le tableau de bord et les opérations restent utilisables.
export const laravelBudgetService: BudgetService = {
  list: async () => [],
  get: async () => null,
  create: () => notAvailable("#24"),
  update: () => notAvailable("#25"),
  delete: () => notAvailable("#26"),
  saveMany: () => notAvailable("#27"),
}
