import { SquarePen } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BUDGET_STATUS_UI } from "@/features/budgets/budget-status"
import { getPercent, getStatus } from "@/features/budgets/budget-utils"
import { CATEGORY_ICONS } from "@/features/categories/category-icons"
import { formatCents } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Budget, BudgetStatus, Category } from "@/types"

interface BudgetElementProps {
  budget: Budget
  category?: Category
  spentCents: number
}

function BudgetBalance({ status, remainingCents }: { status: BudgetStatus; remainingCents: number }) {
  const messages = {
    ok: `${formatCents(remainingCents)} restants`,
    warning: "Budget presque atteint",
    over: `Dépassement : +${formatCents(Math.abs(remainingCents))}`,
  }
  const { icon: Icon, text } = BUDGET_STATUS_UI[status]

  return (
    <p className={cn("flex items-center gap-1.5 text-sm", text)}>
      <Icon className="size-4" aria-hidden="true" />
      {messages[status]}
    </p>
  )
}

/** Carte d'un budget : consommation, état et accès à la modification. */
export function BudgetElement({ budget, category, spentCents }: BudgetElementProps) {
  const CategoryIcon = category ? CATEGORY_ICONS[category.icon] : undefined
  const status = getStatus(spentCents, budget.capCents)
  const { icon: StatusIcon, badge, bar } = BUDGET_STATUS_UI[status]
  const percent = getPercent(spentCents, budget.capCents)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-primary">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full",
              category ? "text-white" : "bg-muted text-muted-foreground",
            )}
            style={category ? { backgroundColor: `var(--${category.color})` } : undefined}
          >
            {CategoryIcon ? <CategoryIcon className="size-4" aria-hidden="true" /> : null}
          </span>
          {category?.name ?? "Catégorie inconnue"}
          <div className={cn("ml-auto flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold", badge)}>
            <StatusIcon className="size-4" aria-hidden="true" />
            {percent} %
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Progress
          aria-label={`Budget ${category?.name ?? ""}`}
          value={Math.min(percent, 100)}
          indicatorClassName={bar}
        />
        <div className="flex gap-1">
          <span className="text-primary">{formatCents(spentCents)}</span>
          <span className="text-muted-foreground">/ {formatCents(budget.capCents)}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <BudgetBalance status={status} remainingCents={budget.capCents - spentCents} />
          <Button asChild variant="outline" size="sm" className="bg-card text-primary">
            <Link to={`/budgets/${budget.id}/modifier`}>
              <SquarePen aria-hidden="true" /> Modifier
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
