import { ChevronDown } from "lucide-react"

import { Progress } from "@/components/ui/progress"

// Données de démonstration, remplacées par leur issue dédiée.
const BUDGET_PROGRESS = [
  { name: "Logement", percent: 100 },
  { name: "Alimentation", percent: 60 },
  { name: "Loisirs", percent: 110 },
]

function budgetStatusClasses(percent: number) {
  if (percent > 100) return { text: "text-destructive", bar: "bg-destructive" }
  if (percent >= 80) return { text: "text-warning-700", bar: "bg-warning" }
  return { text: "text-success", bar: "bg-success" }
}

export function BudgetProgress() {
  return (
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-primary">Progression des budgets</h2>
          <ChevronDown className="size-5 text-muted-foreground" />
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {BUDGET_PROGRESS.map((budget) => {
            const status = budgetStatusClasses(budget.percent)
            return (
              <div key={budget.name}>
                <div className="flex items-center justify-between text-sm">
                  <p className="font-medium text-primary">{budget.name}</p>
                  <p className={`font-semibold ${status.text}`}>{budget.percent} %</p>
                </div>
                <Progress
                  aria-label={`Budget ${budget.name}`}
                  value={Math.min(budget.percent, 100)}
                  className="mt-1 h-2"
                  indicatorClassName={status.bar}
                />
              </div>
            )
          })}
        </div>
      </section>
  )
}
