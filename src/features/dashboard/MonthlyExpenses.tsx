import { Bar, BarChart, Cell, XAxis } from "recharts"

import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { formatMonth, shiftMonth } from "@/lib/date"
import { formatCents } from "@/lib/format"
import { totalTypeForMonth } from "@/features/operations/operation-utils"
import type { Operation } from "@/types"

const CHART_CONFIG = { cents: { label: "Dépenses" } } satisfies ChartConfig

interface MonthlyExpensesProps {
  operations: Operation[]
  /** Dernier mois de la série, "YYYY-MM". */
  endMonth: string
  /** Mois mis en évidence. */
  selectedMonth: string
}

/** Dépenses des 12 derniers mois ; les valeurs sont aussi lisibles hors du graphique (US-017). */
export function MonthlyExpenses({ operations, endMonth, selectedMonth }: MonthlyExpensesProps) {
  const data = Array.from({ length: 12 }, (_, index) => {
    const month = shiftMonth(endMonth, index - 11)
    return {
      month,
      short: new Date(`${month}-01T00:00`).toLocaleDateString("fr-FR", { month: "short" }),
      cents: totalTypeForMonth(operations, "expense", month),
    }
  })

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Dépenses des 12 derniers mois</h2>
      <ChartContainer config={CHART_CONFIG} className="mt-2 aspect-auto h-32 w-full">
        <BarChart data={data} accessibilityLayer={false}>
          <XAxis dataKey="short" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} />
          <Bar dataKey="cents" radius={4} isAnimationActive={false}>
            {data.map((entry) => (
              <Cell key={entry.month} fill={entry.month === selectedMonth ? "var(--primary)" : "var(--primary-100)"} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
      {/* Alternative textuelle au graphique, pour les lecteurs d'écran. */}
      <table className="sr-only">
        <caption>Dépenses par mois</caption>
        <thead>
          <tr>
            <th scope="col">Mois</th>
            <th scope="col">Montant</th>
          </tr>
        </thead>
        <tbody>
          {data.map((entry) => (
            <tr key={entry.month}>
              <th scope="row">{formatMonth(entry.month)}</th>
              <td>{formatCents(entry.cents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
