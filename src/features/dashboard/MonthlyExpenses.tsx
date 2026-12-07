import { Bar, BarChart, Cell, XAxis } from "recharts"

import { ChartContainer, type ChartConfig } from "@/components/ui/chart"

// Données de démonstration, remplacées par leur issue dédiée.
const MONTHLY_EXPENSES = [
  { month: "Jan", amount: 1800 },
  { month: "Fév", amount: 2100 },
  { month: "Mar", amount: 1900 },
  { month: "Avr", amount: 2400 },
  { month: "Mai", amount: 2000 },
  { month: "Jun", amount: 2200 },
  { month: "Jul", amount: 2100 },
]

const CHART_CONFIG = {
  amount: { label: "Dépenses" },
} satisfies ChartConfig

export function MonthlyExpenses() {
  return (
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-base font-semibold text-primary">Dépenses par mois</h2>
        <ChartContainer config={CHART_CONFIG} className="mt-2 aspect-auto h-32 w-full">
          <BarChart data={MONTHLY_EXPENSES}>
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} />
            <Bar dataKey="amount" radius={4}>
              {MONTHLY_EXPENSES.map((entry) => (
                <Cell key={entry.month} fill={entry.month === "Jul" ? "var(--primary)" : "var(--primary-100)"} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </section>
  )
}
