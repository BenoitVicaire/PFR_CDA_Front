import { Link } from "react-router-dom"

import { getRecentOperations } from "@/features/dashboard/dashboard-utils"
import { formatCents } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Category, Operation } from "@/types"

interface RecentOperationsProps {
  operations: Operation[]
  month: string
  categoryById: Map<string, Category>
}

/** Cinq dernières opérations du mois affiché, chacune menant à son détail (US-017). */
export function RecentOperations({ operations, month, categoryById }: RecentOperationsProps) {
  const recent = getRecentOperations(operations, month)

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Dernières opérations</h2>
      {recent.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Aucune opération ce mois-ci.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1">
          {recent.map((operation) => (
            <li key={operation.id}>
              <Link
                to={`/operations/${operation.id}`}
                className="flex items-center gap-2 rounded-md py-1.5 text-sm hover:bg-muted"
              >
                <span className="w-11 shrink-0 text-xs font-medium text-muted-foreground">
                  {operation.date.slice(8, 10)}/{operation.date.slice(5, 7)}
                </span>
                <span className="min-w-0 flex-1 truncate text-primary">
                  {operation.label || categoryById.get(operation.categoryId)?.name || "—"}
                </span>
                <span
                  className={cn("font-semibold", operation.type === "income" ? "text-success" : "text-destructive")}
                >
                  {operation.type === "income" ? "+" : "-"}
                  {formatCents(operation.amountCents)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link to="/operations" className="mt-3 inline-block text-sm text-info underline underline-offset-4">
        Voir toutes les opérations
      </Link>
    </section>
  )
}
