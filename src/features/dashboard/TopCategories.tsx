import { Progress } from "@/components/ui/progress"
import { getCategoryShares } from "@/features/dashboard/dashboard-utils"
import { formatMonth } from "@/lib/date"
import { formatCents } from "@/lib/format"
import type { Category, Operation } from "@/types"

interface TopCategoriesProps {
  operations: Operation[]
  month: string
  categoryById: Map<string, Category>
}

/** Les 5 catégories qui pèsent le plus dans les dépenses du mois (US-020, EF-F04). */
export function TopCategories({ operations, month, categoryById }: TopCategoriesProps) {
  const top = getCategoryShares(operations, month, categoryById).slice(0, 5)

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Top 5 des dépenses</h2>
      <p className="text-sm text-muted-foreground first-letter:uppercase">{formatMonth(month)}</p>
      {top.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Aucune dépense ce mois-ci.</p>
      ) : (
        <ol className="mt-3 flex flex-col gap-3">
          {top.map(({ categoryId, name, color, cents, percent }) => (
            <li key={categoryId} className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-primary">{name}</span>
                <span className="text-muted-foreground">{formatCents(cents)}</span>
                <span className="w-12 text-right font-semibold text-primary">{percent} %</span>
              </div>
              {/* La barre reprend le pourcentage du total, déjà écrit au-dessus. */}
              <Progress value={percent} aria-label={`${name} : ${percent} % des dépenses`} />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
