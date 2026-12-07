import { useNavigate, useParams } from "react-router-dom"

import { LoadError } from "@/components/LoadError"
import { CategoryCard } from "@/features/categories/CategoryCard"
import { CategoryForm } from "@/features/categories/CategoryForm"
import { isFallbackCategory, isNameTaken } from "@/features/categories/category-utils"
import { DuplicateCategoryError } from "@/features/categories/errors"
import type { CategoryFormValues } from "@/features/categories/schemas"
import { useAuth } from "@/hooks/useAuth"
import { useCategories } from "@/hooks/useCategories"
import { firebaseCategoryService } from "@/services/firebase/category.service"

/** US-013, EF-C01 : modification. Les catégories par défaut sont aussi personnalisables (EF-C02). */
export function EditCategoryPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { categories, categoryById, loading, error } = useCategories()
  const category = id ? categoryById.get(id) : undefined

  async function handleSubmit(values: CategoryFormValues) {
    if (!user || !category) return
    if (isNameTaken(categories, values.name, category.id)) throw new DuplicateCategoryError()
    // Le type n'est pas modifiable : on ne l'envoie pas.
    await firebaseCategoryService.update(user.id, category.id, {
      name: values.name,
      icon: values.icon,
      color: values.color,
    })
    navigate("/categories")
  }

  return (
    <CategoryCard title="Modifier la catégorie">
      {loading ? (
        <p className="text-muted-foreground">Chargement…</p>
      ) : error ? (
        <LoadError message={error} />
      ) : !category ? (
        <p className="text-muted-foreground">Catégorie introuvable.</p>
      ) : (
        <CategoryForm
          submitLabel="Enregistrer"
          lockType
          lockName={isFallbackCategory(category)}
          defaultValues={{ name: category.name, type: category.type, icon: category.icon, color: category.color }}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/categories")}
        />
      )}
    </CategoryCard>
  )
}
