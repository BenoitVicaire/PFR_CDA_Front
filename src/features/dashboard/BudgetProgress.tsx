import { Check, CircleAlert, TriangleAlert } from "lucide-react"
import { Link } from "react-router-dom"

import { Progress } from "@/components/ui/progress"
import { getSpentCents, getStatus } from "@/features/budgets/budget-utils"
import { formatCents } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Budget, Category, Operation } from "@/types"

// US-016, ENF-U04 : couleur, icône et texte ; l'orange foncé (700) est réservé au texte.
const STATUS_UI = {
  ok: { icon: Check, label: "Dans le budget", text: "text-success", bar: "bg-success" },
  warning: { icon: TriangleAlert, label: "Presque atteint", text: "text-warning-700", bar: "bg-warning" },
  over: { icon: CircleAlert, label: "Dépassé", text: "text-destructive", bar: "bg-destructive" },
}

interface BudgetProgressProps {
  budgets: Budget[]
  operations: Operation[]
  categoryById: Map<string, Category>
}

/** Jauge de chaque budget du mois affiché (US-016, EF-E01). */
export function BudgetProgress({ budgets, operations, categoryById }: BudgetProgressProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Progression des budgets</h2>
      {budgets.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Aucun budget pour ce mois.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {budgets.map((budget) => {
            const spentCents = getSpentCents(budget, operations)
            const percent = Math.round((spentCents / budget.capCents) * 100)
            const status = STATUS_UI[getStatus(spentCents, budget.capCents)]
            const name = categoryById.get(budget.categoryId)?.name ?? "Catégorie inconnue"
            return (
              <li key={budget.id}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <p className="font-medium text-primary">{name}</p>
                  <p className={cn("font-semibold", status.text)}>{percent} %</p>
                </div>
                <Progress
                  aria-label={`Budget ${name}`}
                  value={Math.min(percent, 100)}
                  className="mt-1 h-2"
                  indicatorClassName={status.bar}
                />
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-xs">
                  <p className={cn("flex items-center gap-1", status.text)}>
                    <status.icon className="size-3.5" aria-hidden="true" />
                    {status.label}
                  </p>
                  <p className="text-muted-foreground">
                    {formatCents(spentCents)} sur {formatCents(budget.capCents)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <Link to="/budgets" className="mt-3 inline-block text-sm text-info underline underline-offset-4">
        Voir mes budgets
      </Link>
    </section>
  )
}
