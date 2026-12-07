import { useNavigate } from "react-router-dom"

import { CategoryCard } from "@/features/categories/CategoryCard"
import { CategoryForm } from "@/features/categories/CategoryForm"
import { isNameTaken } from "@/features/categories/category-utils"
import { DuplicateCategoryError } from "@/features/categories/errors"
import type { CategoryFormValues } from "@/features/categories/schemas"
import { useAuth } from "@/hooks/useAuth"
import { firebaseCategoryService } from "@/services/firebase/category.service"
import { toast } from "sonner"

/** US-012, EF-C01 : création d'une catégorie personnalisée. */
export function NewCategoryPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(values: CategoryFormValues) {
    if (!user) return
    // Vérification côté client ; l'API Laravel devra aussi l'imposer (contrainte unique en base).
    const categories = await firebaseCategoryService.list(user.id)
    if (isNameTaken(categories, values.name)) throw new DuplicateCategoryError()
    await firebaseCategoryService.create(user.id, { ...values, isDefault: false })
    toast.success("Catégorie créée.")
    navigate("/categories")
  }

  return (
    <CategoryCard title="Nouvelle catégorie">
      <CategoryForm submitLabel="Valider" onSubmit={handleSubmit} onCancel={() => navigate("/categories")} />
    </CategoryCard>
  )
}
