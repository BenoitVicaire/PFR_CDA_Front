import { Link } from "react-router-dom"
import { Cell, Pie, PieChart } from "recharts"

import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { getExpensesByCategory } from "@/features/dashboard/dashboard-utils"
import { formatCents } from "@/lib/format"
import type { Category, Operation } from "@/types"

const CHART_CONFIG = { amount: { label: "Dépenses" } } satisfies ChartConfig

interface ExpenseBreakdownProps {
  operations: Operation[]
  month: string
  categoryById: Map<string, Category>
}

/**
 * Camembert des dépenses du mois (US-019, EF-F03). La légende donne nom, montant et pourcentage
 * en texte, et chaque ligne ouvre la liste des opérations filtrée sur la catégorie et le mois.
 */
export function ExpenseBreakdown({ operations, month, categoryById }: ExpenseBreakdownProps) {
  const expenses = getExpensesByCategory(operations, month)
  const total = expenses.reduce((sum, expense) => sum + expense.cents, 0)
  const slices = expenses.map((expense) => {
    const category = categoryById.get(expense.categoryId)
    return {
      ...expense,
      name: category?.name ?? "Catégorie inconnue",
      fill: category ? `var(--${category.color})` : "var(--muted-foreground)",
      percent: Math.round((expense.cents / total) * 100),
    }
  })

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Répartition des dépenses</h2>
      {slices.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Aucune dépense ce mois-ci.</p>
      ) : (
        <>
          <ChartContainer config={CHART_CONFIG} className="mx-auto mt-2 aspect-square max-h-40">
            <PieChart>
              {/* rootTabIndex -1 : le clavier passe par la légende, qui porte l'information. */}
              <Pie data={slices} dataKey="cents" nameKey="name" innerRadius={50} outerRadius={70} rootTabIndex={-1} isAnimationActive={false}>
                {slices.map((slice) => (
                  <Cell key={slice.categoryId} fill={slice.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="mt-3 flex flex-col gap-1">
            {slices.map((slice) => (
              <li key={slice.categoryId}>
                <Link
                  to="/operations"
                  state={{ categoryId: slice.categoryId, month }}
                  className="flex items-center gap-2 rounded-md py-1 text-sm hover:bg-muted"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.fill }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate text-primary">{slice.name}</span>
                  <span className="text-muted-foreground">{formatCents(slice.cents)}</span>
                  <span className="w-12 text-right font-semibold text-primary">{slice.percent} %</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
