import type { Category } from "@/types"

export interface CategoryService {
  list(userId: string): Promise<Category[]>
  create(userId: string, data: Omit<Category, "id">): Promise<void>
  /** Crée plusieurs catégories en une seule écriture : toutes ou aucune. */
  createMany(userId: string, data: Omit<Category, "id">[]): Promise<void>
  update(userId: string, categoryId: string, data: Partial<Omit<Category, "id">>): Promise<void>
  /**
   * Supprime une catégorie (US-013, EF-C01) : ses opérations passent à `fallbackCategoryId`
   * et ses budgets sont supprimés (la catégorie de repli peut déjà en avoir un pour le même mois).
   * Refusé pour une catégorie par défaut (EF-C02) : elle reste seulement modifiable.
   */
  delete(userId: string, categoryId: string, fallbackCategoryId: string): Promise<void>
}
