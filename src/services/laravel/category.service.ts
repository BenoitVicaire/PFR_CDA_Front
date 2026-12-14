import type { CategoryService } from "@/services/category-service"
import type { Category } from "@/types"

import { notAvailable, request } from "./client"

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

/**
 * Implémentation de {@link CategoryService} sur l'API Laravel.
 * `userId` est ignoré : l'API identifie l'utilisateur par son jeton.
 */
export const laravelCategoryService: CategoryService = {
  async list() {
    const { data } = await request<{ data: ApiCategory[] }>("GET", "/categories")
    return data.map(toCategory)
  },

  create: () => notAvailable("#14"),
  createMany: () => notAvailable("#14"),
  update: () => notAvailable("#15"),
  delete: () => notAvailable("#16"),
}
