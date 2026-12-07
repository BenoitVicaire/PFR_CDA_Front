import { X } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { BudgetForm } from "@/features/budgets/BudgetForm"
import { useAuth } from "@/hooks/useAuth"
import { firebaseBudgetService } from "@/services/firebase/budget.service"
import type { BudgetFormValues } from "@/features/budgets/schemas"
import { DuplicateBudgetError } from "@/features/budgets/errors"
import { toast } from "sonner"

export function NewBudgetPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  // Mois transmis par la liste quand elle n'avait aucun budget à montrer.
  const requestedMonth = (useLocation().state as { month?: string } | null)?.month

  async function handleSubmit(values: BudgetFormValues) {
    if (!user) return
    // Vérification côté client ; l'API Laravel devra aussi l'imposer (contrainte unique en base).
    const monthBudgets = await firebaseBudgetService.list(user.id, values.month)
    if (monthBudgets.some((budget) => budget.categoryId === values.categoryId)) {
      throw new DuplicateBudgetError()
    }
    await firebaseBudgetService.create(user.id, {
      categoryId: values.categoryId,
      month: values.month,
      capCents: Math.round(values.amount * 100),
    })
    toast.success("Budget créé.")
    navigate("/budgets")
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-8">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-primary">Nouveau budget</h1>
          <Link to="/budgets" aria-label="Fermer" className="text-muted-foreground hover:text-primary">
            <X className="size-5" />
          </Link>
        </div>
        <BudgetForm
          submitLabel="Valider"
          defaultValues={requestedMonth ? { month: requestedMonth } : undefined}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/budgets")}
        />
      </div>
    </div>
  )
}
