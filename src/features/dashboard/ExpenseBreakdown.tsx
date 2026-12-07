import { Cell, Pie, PieChart } from "recharts"

import { ChartContainer, type ChartConfig } from "@/components/ui/chart"

// Données de démonstration, remplacées par leur issue dédiée.
const EXPENSE_BREAKDOWN = [
  { name: "Logement", value: 42, fill: "var(--category-9)" },
  { name: "Alimentation", value: 12, fill: "var(--category-2)" },
  { name: "Loisirs", value: 25, fill: "var(--category-3)" },
  { name: "Factures", value: 21, fill: "var(--category-1)" },
]

const CHART_CONFIG = {
  amount: { label: "Dépenses" },
} satisfies ChartConfig

export function ExpenseBreakdown() {
  return (
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-base font-semibold text-primary">Répartition des dépenses</h2>
        <ChartContainer config={CHART_CONFIG} className="mx-auto mt-2 aspect-square max-h-40">
          <PieChart>
            <Pie data={EXPENSE_BREAKDOWN} dataKey="value" nameKey="name" innerRadius={50} outerRadius={70}>
              {EXPENSE_BREAKDOWN.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="mt-3 flex flex-col gap-2">
          {EXPENSE_BREAKDOWN.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2 text-sm">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.fill }} />
              <p className="flex-1 text-primary">{entry.name}</p>
              <p className="font-semibold text-primary">{entry.value} %</p>
            </div>
          ))}
        </div>
      </section>
  )
}
