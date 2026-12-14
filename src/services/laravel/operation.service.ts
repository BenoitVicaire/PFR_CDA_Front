import type { OperationService } from "@/services/operation-service"
import type { Operation } from "@/types"

import { ApiError, request } from "./client"

interface ApiOperation {
  id: number
  type: Operation["type"]
  amount_cents: number
  date: string
  label: string | null
  category_id: number
  deleted_at: string | null
}

function toOperation(operation: ApiOperation): Operation {
  return {
    id: String(operation.id),
    type: operation.type,
    amountCents: operation.amount_cents,
    date: operation.date,
    label: operation.label,
    categoryId: String(operation.category_id),
    deletedAt: operation.deleted_at,
  }
}

// `type` n'est pas envoyé : l'API le déduit de la catégorie.
// Les champs absents (`undefined`) ne figurent pas dans le JSON : ils restent inchangés.
function toPayload(data: Partial<Operation>) {
  return {
    amount_cents: data.amountCents,
    date: data.date,
    label: data.label,
    category_id: data.categoryId === undefined ? undefined : Number(data.categoryId),
  }
}

/**
 * Implémentation de {@link OperationService} sur l'API Laravel.
 * `userId` est ignoré : l'API identifie l'utilisateur par son jeton.
 */
export const laravelOperationService: OperationService = {
  async list() {
    const { data } = await request<{ data: ApiOperation[] }>("GET", "/operations")
    return data.map(toOperation)
  },

  async get(_userId, operationId) {
    try {
      const { data } = await request<{ data: ApiOperation }>("GET", `/operations/${encodeURIComponent(operationId)}`)
      return toOperation(data)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  async create(_userId, data) {
    await request("POST", "/operations", toPayload(data))
  },

  async update(_userId, operationId, data) {
    await request("PATCH", `/operations/${encodeURIComponent(operationId)}`, toPayload(data))
  },

  // Suppression logique côté serveur (EF-B02).
  async softDelete(_userId, operationId) {
    await request("DELETE", `/operations/${encodeURIComponent(operationId)}`)
  },
}
