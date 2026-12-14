import type { CategoryService } from "@/services/category-service"
import type { Category } from "@/types"

import { request } from "./client"

interface ApiCategory {
  id: number
  name: string
  icon: string
  color: string
  type: Category["type"]
  is_default: boolean
}

function toCategory({ id, is_default, ...category }: ApiCategory): Category {
  return { ...category, id: String(id), isDefault: is_default }
}

// `isDefault` n'est pas envoyé : seul le serveur crée des catégories par défaut.
function toPayload({ name, icon, color, type }: Partial<Category>) {
  return { name, icon, color, type }
}

const path = (categoryId: string) => `/categories/${encodeURIComponent(categoryId)}`

/**
 * Implémentation de {@link CategoryService} sur l'API Laravel.
 * `userId` est ignoré : l'API identifie l'utilisateur par son jeton.
 */
export const laravelCategoryService: CategoryService = {
  async list() {
    const { data } = await request<{ data: ApiCategory[] }>("GET", "/categories")
    return data.map(toCategory)
  },

  async create(_userId, data) {
    await request("POST", "/categories", toPayload(data))
  },

  // Sert à créer les catégories par défaut : avec l'API, l'inscription s'en charge côté serveur.
  createMany: () => Promise.reject(new Error("L'API crée les catégories par défaut à l'inscription")),

  async update(_userId, categoryId, data) {
    await request("PATCH", path(categoryId), toPayload(data))
  },

  // Le serveur réaffecte les opérations et supprime les budgets en une transaction.
  async delete(_userId, categoryId, fallbackCategoryId) {
    await request("DELETE", path(categoryId), { fallback_category_id: Number(fallbackCategoryId) })
  },
}
