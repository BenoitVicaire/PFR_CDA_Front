import { Download } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { buildDataExport } from "@/features/account/data-export"
import { useAuth } from "@/hooks/useAuth"
import { toLocalDate } from "@/lib/date"
import { downloadJson } from "@/lib/download"
import { firebaseBudgetService } from "@/services/firebase/budget.service"
import { firebaseCategoryService } from "@/services/firebase/category.service"
import { firebaseOperationService } from "@/services/firebase/operation.service"

export function DataExportSection() {
  const { user } = useAuth()
  const [exporting, setExporting] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleExport() {
    if (!user) return
    setExporting(true)
    setFailed(false)
    try {
      const [categories, operations, budgets] = await Promise.all([
        firebaseCategoryService.list(user.id),
        firebaseOperationService.list(user.id),
        firebaseBudgetService.list(user.id),
      ])
      downloadJson(
        `budget-perso-export-${toLocalDate()}.json`,
        buildDataExport(user, { categories, operations, budgets }),
      )
    } catch {
      setFailed(true)
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Mes données personnelles</h2>
      <p className="text-sm text-muted-foreground">
        Téléchargez votre profil, vos catégories, vos opérations et vos budgets dans un fichier JSON.
      </p>
      <Button type="button" variant="outline" onClick={handleExport} disabled={exporting}>
        <Download aria-hidden="true" />
        {exporting ? "Export en cours…" : "Exporter au format JSON"}
      </Button>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          L'export a échoué, réessayez.
        </p>
      ) : null}
    </section>
  )
}
