import type { CategoryService } from "@/services/category-service"

import { getUserData, nextId } from "./store"

/** Implémentation en mémoire de {@link CategoryService} pour les tests de bout en bout. */
export const firebaseCategoryService: CategoryService = {
  async list(userId) {
    return structuredClone(getUserData(userId).categories)
  },

  async create(userId, data) {
    getUserData(userId).categories.push({ ...data, id: nextId("cat") })
  },

  async createMany(userId, data) {
    getUserData(userId).categories.push(...data.map((category) => ({ ...category, id: nextId("cat") })))
  },

  async update(userId, categoryId, data) {
    const category = getUserData(userId).categories.find((item) => item.id === categoryId)
    if (!category) throw new Error("Catégorie introuvable")
    Object.assign(category, data)
  },

  async delete(userId, categoryId, fallbackCategoryId) {
    const data = getUserData(userId)
    if (data.categories.find((item) => item.id === categoryId)?.isDefault) {
      throw new Error("Une catégorie par défaut ne peut pas être supprimée")
    }
    data.operations
      .filter((item) => item.categoryId === categoryId)
      .forEach((item) => {
        item.categoryId = fallbackCategoryId
      })
    data.budgets = data.budgets.filter((item) => item.categoryId !== categoryId)
    data.categories = data.categories.filter((item) => item.id !== categoryId)
  },
}
