import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import { LoadError } from "@/components/LoadError"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { BalanceHistory } from "@/features/dashboard/BalanceHistory"
import { TopCategories } from "@/features/dashboard/TopCategories"
import { useAuth } from "@/hooks/useAuth"
import { useCategories } from "@/hooks/useCategories"
import { toLocalMonth } from "@/lib/date"
import { firebaseOperationService } from "@/services/firebase/operation.service"
import type { Operation } from "@/types"

/** US-018, US-020 : les tendances sur 12 mois et les postes les plus lourds du mois en cours. */
export function StatisticsPage() {
  const { user } = useAuth()
  const { categoryById, loading: categoriesLoading, error: categoriesError } = useCategories()
  const [operations, setOperations] = useState<Operation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const currentMonth = toLocalMonth()

  useEffect(() => {
    if (!user) return
    firebaseOperationService
      .list(user.id)
      .then(setOperations)
      .catch(() => setError("Impossible de charger les statistiques."))
      .finally(() => setLoading(false))
  }, [user])

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-3">
      <h1 className="text-center text-2xl font-bold text-primary">Statistiques</h1>
      {loading || categoriesLoading ? (
        <Spinner className="size-6 text-primary" />
      ) : error || categoriesError ? (
        <LoadError message={error ?? categoriesError!} />
      ) : !operations.some((operation) => !operation.deletedAt) ? (
        <section className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
          <h2 className="text-base font-semibold text-primary">Pas encore de statistiques</h2>
          <p className="text-sm text-muted-foreground">Elles apparaîtront dès votre première opération.</p>
          <Button asChild>
            <Link to="/operations/new">Ajouter une opération</Link>
          </Button>
        </section>
      ) : (
        <>
          <TopCategories operations={operations} month={currentMonth} categoryById={categoryById} />
          <BalanceHistory operations={operations} endMonth={currentMonth} />
        </>
      )}
    </div>
  )
}
