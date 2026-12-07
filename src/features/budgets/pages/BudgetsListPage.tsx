import { PageLayout } from "@/components/PageLayout"
import { MonthPicker } from "@/components/MonthPicker"
import { Button } from "@/components/ui/button"
import { useCategories } from "@/hooks/useCategories"
import { LoadError } from "@/components/LoadError"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { BudgetElement } from "@/features/budgets/BudgetElement"
import { useAuth } from "@/hooks/useAuth"
import { formatMonth, toLocalMonth } from "@/lib/date"
import { firebaseOperationService } from "@/services/firebase/operation.service"
import type { Operation } from "@/types"
import { getSpentCents, groupBudgetsByAlert } from "@/features/budgets/budget-utils"
import { OverBudgetAlert } from "@/features/budgets/OverBudgetAlert"
import type { Budget } from "@/types"
import { firebaseBudgetService } from "@/services/firebase/budget.service"
import { CarryOverBudgets } from "@/features/budgets/CarryOverBudgets"
import { PageSkeleton } from "@/components/PageSkeleton"

export function BudgetsListPage() {
  const { user } = useAuth()
  const [operations, setOperations] = useState<Operation[]>([])
  const [loading, setLoading] = useState(true)
  const [allBudgets, setAllBudgets] = useState<Budget[]>([])
  const currentMonth = toLocalMonth()
  const [error, setError] = useState<string | null>(null)

  const [monthFilter, setMonthFilter] = useState<string>(currentMonth)
  const { categoryById, error: categoriesError } = useCategories()

  // Tous les budgets sont lus : la reconduction a besoin du mois précédent.
  const budgets = monthFilter ? allBudgets.filter((b) => b.month === monthFilter) : allBudgets

  async function reloadBudgets() {
    if (user) setAllBudgets(await firebaseBudgetService.list(user.id))
  }

  useEffect(() => {
    if (!user) return
    Promise.all([firebaseOperationService.list(user.id), firebaseBudgetService.list(user.id)])
      .then(([operation, budget]) => {
        setOperations(operation)
        setAllBudgets(budget)
        setError(null)
      })
      .catch(() => setError("Impossible de charger les budgets."))
      .finally(() => setLoading(false))
  }, [user])

  return (
    <PageLayout title="Budgets">
      {/* flex-wrap : sur petit écran les boutons passent à la ligne (ENF-C02). */}
      <div className="flex flex-wrap items-center gap-3">
        <MonthPicker value={monthFilter} onChange={setMonthFilter} />
        <Button asChild className="sm:ml-auto">
          <Link to="/budgets/nouveau">+ Ajouter un budget</Link>
        </Button>
      </div>

      {/* La reconduction vise un mois précis : rien à proposer sur « Tous les mois ». */}
      {!loading && !error && monthFilter ? (
        <CarryOverBudgets budgets={allBudgets} month={monthFilter} onDone={reloadBudgets} />
      ) : null}

      {loading ? (
        <PageSkeleton />
      ) : error || categoriesError ? (
        <LoadError message={error ?? categoriesError!} />
      ) : (
        <>
          {/* US-016 : ne s'affiche que s'il y a un budget dépassé ou à surveiller. */}
          <OverBudgetAlert {...groupBudgetsByAlert(budgets, operations)} operations={operations} />
          {/* US-014 : un mois sans budget le dit et propose d'en créer un, pour ce mois. */}
          {budgets.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
              <h2 className="text-base font-semibold text-primary">
                {monthFilter ? `Aucun budget pour ${formatMonth(monthFilter)}` : "Aucun budget"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Fixez un plafond à une catégorie de dépenses pour suivre sa consommation.
              </p>
              <Button asChild variant="outline">
                <Link to="/budgets/nouveau" state={{ month: monthFilter || currentMonth }}>
                  Créer un budget pour ce mois
                </Link>
              </Button>
            </div>
          ) : null}
          <section className="space-y-4">
            {budgets.map((b) => (
              <BudgetElement
                key={b.id}
                budget={b}
                category={categoryById.get(b.categoryId)}
                spentCents={getSpentCents(b, operations)}
              />
            ))}
          </section>
        </>
      )}
    </PageLayout>
  )
}
