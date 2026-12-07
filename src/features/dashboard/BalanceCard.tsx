import { formatMonth, shiftMonth } from "@/lib/date"
import { formatCents } from "@/lib/format"
import { totalTypeForMonth } from "@/lib/utils"
import type { Operation } from "@/types"

/** Solde, revenus et dépenses du mois, comparés au mois précédent (US-017, EF-F01). */
export function BalanceCard({ operations, month }: { operations: Operation[]; month: string }) {
  const previousMonth = shiftMonth(month, -1)
  const income = totalTypeForMonth(operations, "income", month)
  const expense = totalTypeForMonth(operations, "expense", month)
  const balance = income - expense
  const previousBalance =
    totalTypeForMonth(operations, "income", previousMonth) - totalTypeForMonth(operations, "expense", previousMonth)
  const previousLabel = formatMonth(previousMonth).split(" ")[0]

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm text-muted-foreground">Solde</h2>
      <div className="flex items-center gap-2">
        <p className={`text-3xl font-bold ${balance > 0 ? "text-success" : "text-destructive"}`}>{formatCents(balance)}</p>
        <p className={`text-xs font-medium ${balance > previousBalance ? "text-success" : "text-destructive"}`}>
          {balance > previousBalance ? "↑" : "↓"} vs {previousLabel}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <p className="text-muted-foreground">Revenus</p>
        <p className="font-semibold text-success">{formatCents(income)}</p>
      </div>
      <div className="flex items-center justify-between text-sm">
        <p className="text-muted-foreground">Dépenses</p>
        <p className="font-semibold text-destructive">- {formatCents(expense)}</p>
      </div>
    </section>
  )
}
