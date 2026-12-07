import { useEffect, useState } from "react"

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
import { useAuth } from "@/hooks/useAuth"
import { firebaseBudgetService } from "@/services/firebase/budget.service"
import { firebaseCategoryService } from "@/services/firebase/category.service"
import { firebaseOperationService } from "@/services/firebase/operation.service"
import type { Category } from "@/types"
import { toast } from "sonner"

interface DeleteCategoryProps {
  category: Category
  /** Catégorie qui reçoit les opérations réaffectées. */
  fallback: Category
  onDeleted: () => void
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`

/** US-013, EF-C01 : suppression, après annonce de ce qu'elle entraîne. */
export function DeleteCategory({ category, fallback, onDeleted }: DeleteCategoryProps) {
  const { user } = useAuth()
  const [usage, setUsage] = useState<{ operations: number; budgets: number } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!user) return
    Promise.all([firebaseOperationService.list(user.id), firebaseBudgetService.list(user.id)])
      .then(([operations, budgets]) =>
        setUsage({
          operations: operations.filter((item) => !item.deletedAt && item.categoryId === category.id).length,
          budgets: budgets.filter((item) => item.categoryId === category.id).length,
        }),
      )
      // Sans le décompte, la fenêtre garde un texte général : la suppression reste possible.
      .catch(() => setUsage(null))
  }, [user, category.id])

  async function handleDelete() {
    if (!user) return
    setFailed(false)
    try {
      await firebaseCategoryService.delete(user.id, category.id, fallback.id)
      toast.success("Catégorie supprimée.")
      onDeleted()
    } catch {
      setFailed(true)
    }
  }

  return (
    <>
      {failed ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          La suppression a échoué, réessayez.
        </p>
      ) : null}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="sm" className="mt-3 w-full">
            Supprimer cette catégorie
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer « {category.name} » ?</AlertDialogTitle>
            <AlertDialogDescription>
              {usage
                ? `${plural(usage.operations, "opération")} à réaffecter vers « ${fallback.name} » et ${plural(usage.budgets, "budget")} à supprimer.`
                : `Ses opérations seront réaffectées à « ${fallback.name} » et ses budgets supprimés.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
