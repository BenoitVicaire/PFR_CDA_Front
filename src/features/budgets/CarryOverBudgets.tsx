import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { planCarryOver } from "@/features/budgets/budget-utils"
import { useAuth } from "@/hooks/useAuth"
import { formatMonth, shiftMonth } from "@/lib/date"
import { firebaseBudgetService } from "@/services/firebase/budget.service"
import type { Budget } from "@/types"

interface CarryOverBudgetsProps {
  /** Tous les budgets de l'utilisateur. */
  budgets: Budget[]
  /** Mois qui reçoit les budgets, "YYYY-MM". */
  month: string
  onDone: () => Promise<void>
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`

/** US-015, EF-D02 : reprend les budgets du mois précédent, avec confirmation s'il y en a déjà. */
export function CarryOverBudgets({ budgets, month, onDone }: CarryOverBudgetsProps) {
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<{ month: string; message: string; failed: boolean } | null>(null)

  const previousMonth = shiftMonth(month, -1)
  const previousName = formatMonth(previousMonth)
  const { creations, updates } = planCarryOver(budgets, month)
  const count = creations.length + updates.length
  const hasBudgets = budgets.some((budget) => budget.month === month)
  const hasPrevious = budgets.some((budget) => budget.month === previousMonth)

  async function carryOver() {
    if (!user) return
    setSaving(true)
    setResult(null)
    try {
      await firebaseBudgetService.saveMany(user.id, creations, updates)
      await onDone()
      setResult({ month, message: `${plural(count, "budget")} repris de ${previousName}.`, failed: false })
    } catch {
      setResult({ month, message: "La reconduction a échoué, réessayez.", failed: true })
    } finally {
      setSaving(false)
    }
  }

  // Un bouton désactivé doit dire pourquoi, en texte visible (ENF-U04).
  const reason = !hasPrevious
    ? `Aucun budget en ${previousName} à reconduire.`
    : count === 0
      ? `Les budgets de ${previousName} sont déjà repris.`
      : null

  const button = (
    <Button
      type="button"
      variant="outline"
      disabled={saving || count === 0}
      aria-describedby={reason ? "carry-over-reason" : undefined}
      // Sans budget sur le mois, rien ne peut être écrasé : pas de confirmation.
      onClick={hasBudgets ? undefined : carryOver}
    >
      Reconduire de {previousName}
    </Button>
  )

  return (
    <div className="flex flex-col items-start gap-1">
      {hasBudgets ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>{button}</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reconduire les budgets de {previousName} ?</AlertDialogTitle>
              <AlertDialogDescription>
                {plural(updates.length, "plafond")} à remplacer et {plural(creations.length, "budget")} à ajouter. Les
                budgets absents de {previousName} sont conservés.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={carryOver}>Reconduire</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        button
      )}
      {/* Le résultat d'un autre mois n'a plus de sens : il disparaît quand on change de mois. */}
      {result?.month === month ? (
        <p
          role={result.failed ? "alert" : "status"}
          className={result.failed ? "text-sm text-destructive" : "text-sm text-success"}
        >
          {result.message}
        </p>
      ) : reason ? (
        <p id="carry-over-reason" className="text-sm text-muted-foreground">
          {reason}
        </p>
      ) : null}
    </div>
  )
}
