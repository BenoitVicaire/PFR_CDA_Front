import { formatMonth, shiftMonth } from "@/lib/date"
import { formatCents } from "@/lib/format"
import { totalTypeForMonth } from "@/features/operations/operation-utils"
import { cn } from "@/lib/utils"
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
  // Un solde nul ou stable n'est ni une bonne ni une mauvaise nouvelle : couleur neutre.
  const balanceClass = balance > 0 ? "text-success" : balance < 0 ? "text-destructive" : "text-primary"
  const trend =
    balance > previousBalance
      ? { arrow: "↑", className: "text-success" }
      : balance < previousBalance
        ? { arrow: "↓", className: "text-destructive" }
        : { arrow: "=", className: "text-muted-foreground" }

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm text-muted-foreground">Solde</h2>
      <div className="flex items-center gap-2">
        <p className={cn("text-3xl font-bold", balanceClass)}>{formatCents(balance)}</p>
        <p className={cn("text-xs font-medium", trend.className)}>
          {trend.arrow} vs {previousLabel}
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
