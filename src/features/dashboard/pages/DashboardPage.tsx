import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import { LoadError } from "@/components/LoadError"
import { PageSkeleton } from "@/components/PageSkeleton"
import { Button } from "@/components/ui/button"
import { groupBudgetsByAlert } from "@/features/budgets/budget-utils"
import { OverBudgetAlert } from "@/features/budgets/OverBudgetAlert"
import { BalanceCard } from "@/features/dashboard/BalanceCard"
import { BudgetProgress } from "@/features/dashboard/BudgetProgress"
import { ExpenseBreakdown } from "@/features/dashboard/ExpenseBreakdown"
import { MonthlyExpenses } from "@/features/dashboard/MonthlyExpenses"
import { MonthSwitcher } from "@/features/dashboard/MonthSwitcher"
import { RecentOperations } from "@/features/dashboard/RecentOperations"
import { useAuth } from "@/hooks/useAuth"
import { useCategories } from "@/hooks/useCategories"
import { shiftMonth, toLocalMonth } from "@/lib/date"
import { firebaseBudgetService } from "@/services/firebase/budget.service"
import { firebaseOperationService } from "@/services/firebase/operation.service"
import type { Budget, Operation } from "@/types"

export function DashboardPage() {
  const { user } = useAuth()
  const { categoryById, loading: categoriesLoading, error: categoriesError } = useCategories()
  const [operations, setOperations] = useState<Operation[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const currentMonth = toLocalMonth()
  const [month, setMonth] = useState(currentMonth)

  // Tout est lu une fois : changer de mois ne relance aucune requête.
  useEffect(() => {
    if (!user) return
    Promise.all([firebaseOperationService.list(user.id), firebaseBudgetService.list(user.id)])
      .then(([operationList, budgetList]) => {
        setOperations(operationList)
        setBudgets(budgetList)
      })
      .catch(() => setError("Impossible de charger le tableau de bord."))
      .finally(() => setLoading(false))
  }, [user])

  const monthBudgets = budgets.filter((budget) => budget.month === month)
  const hasOperations = operations.some((operation) => !operation.deletedAt)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-3">
      <h1 className="text-center text-2xl font-bold text-primary">Tableau de bord</h1>
      {user?.displayName ? (
        <p className="truncate text-center text-sm text-muted-foreground">Bonjour {user.displayName}</p>
      ) : null}
      {loading || categoriesLoading ? (
        <PageSkeleton rows={4} />
      ) : error || categoriesError ? (
        <LoadError message={error ?? categoriesError!} />
      ) : !hasOperations ? (
        <section className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
          <h2 className="text-base font-semibold text-primary">Aucune opération pour l'instant</h2>
          <p className="text-sm text-muted-foreground">
            Ajoutez un premier revenu ou une première dépense pour voir votre situation du mois.
          </p>
          <Button asChild>
            <Link to="/operations/new">Ajouter ma première opération</Link>
          </Button>
        </section>
      ) : (
        <>
          {/* EF-F01 : le mois en cours et les 11 précédents. */}
          <MonthSwitcher month={month} min={shiftMonth(currentMonth, -11)} max={currentMonth} onChange={setMonth} />
          <BalanceCard operations={operations} month={month} />
          <OverBudgetAlert {...groupBudgetsByAlert(monthBudgets, operations)} operations={operations} />
          <BudgetProgress budgets={monthBudgets} operations={operations} categoryById={categoryById} />
          <ExpenseBreakdown operations={operations} month={month} categoryById={categoryById} />
          <MonthlyExpenses operations={operations} endMonth={currentMonth} selectedMonth={month} />
          <RecentOperations operations={operations} month={month} categoryById={categoryById} />
        </>
      )}
    </div>
  )
}
