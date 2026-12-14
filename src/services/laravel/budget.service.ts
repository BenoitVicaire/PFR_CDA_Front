import type { BudgetService } from "@/services/budget-service"
import type { Budget } from "@/types"

import { ApiError, request } from "./client"

interface ApiBudget {
  id: number
  category_id: number
  month: string
  cap_cents: number
}

function toBudget(budget: ApiBudget): Budget {
  return {
    id: String(budget.id),
    categoryId: String(budget.category_id),
    month: budget.month as Budget["month"],
    capCents: budget.cap_cents,
  }
}

function toPayload(data: Omit<Budget, "id">) {
  return { category_id: Number(data.categoryId), month: data.month, cap_cents: data.capCents }
}

const path = (budgetId: string) => `/budgets/${encodeURIComponent(budgetId)}`

/**
 * Implémentation de {@link BudgetService} sur l'API Laravel.
 * `userId` est ignoré : l'API identifie l'utilisateur par son jeton.
 */
export const laravelBudgetService: BudgetService = {
  async list(_userId, month) {
    const query = month ? `?month=${encodeURIComponent(month)}` : ""
    const { data } = await request<{ data: ApiBudget[] }>("GET", `/budgets${query}`)
    return data.map(toBudget)
  },

  async get(_userId, budgetId) {
    try {
      const { data } = await request<{ data: ApiBudget }>("GET", path(budgetId))
      return toBudget(data)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  async create(_userId, data) {
    await request("POST", "/budgets", toPayload(data))
  },

  // La catégorie et le mois identifient le budget : seul le plafond se modifie.
  async update(_userId, budgetId, data) {
    await request("PATCH", path(budgetId), { cap_cents: data.capCents })
  },

  async delete(_userId, budgetId) {
    await request("DELETE", path(budgetId))
  },

  async saveMany(_userId, creations, updates) {
    await request("POST", "/budgets/batch", {
      creations: creations.map(toPayload),
      updates: updates.map(({ id, capCents }) => ({ id: Number(id), cap_cents: capCents })),
    })
  },
}
