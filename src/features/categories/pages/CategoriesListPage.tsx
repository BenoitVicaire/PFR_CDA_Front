import { Plus, SquarePen } from "lucide-react"
import { Link } from "react-router-dom"

import { LoadError } from "@/components/LoadError"
import { Button } from "@/components/ui/button"
import { CATEGORY_ICONS } from "@/features/categories/category-icons"
import { useCategories } from "@/hooks/useCategories"
import { PageSkeleton } from "@/components/PageSkeleton"

export function CategoriesListPage() {
  const { categories, loading, error } = useCategories()

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-primary">Catégories</h1>
        <Button asChild>
          <Link to="/categories/nouvelle">
            <Plus aria-hidden="true" />
            Créer une catégorie
          </Link>
        </Button>
      </div>

      {loading ? (
        <PageSkeleton rows={6} className="mt-6" />
      ) : error ? (
        <div className="mt-6">
          <LoadError message={error} />
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.icon]
            return (
              <li
                key={category.id}
                className="flex items-center gap-3 rounded-md border border-border bg-card p-3"
              >
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: `var(--${category.color})` }}
                >
                  {Icon ? <Icon className="size-4" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{category.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {category.type === "income" ? "Revenu" : "Dépense"}
                    {category.isDefault ? " · par défaut" : ""}
                  </span>
                </span>
                <Button asChild variant="outline" size="icon-sm">
                  <Link to={`/categories/${category.id}/modifier`} aria-label={`Modifier ${category.name}`}>
                    <SquarePen aria-hidden="true" />
                  </Link>
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
