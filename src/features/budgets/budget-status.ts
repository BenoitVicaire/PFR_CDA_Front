import { Check, CircleAlert, TriangleAlert, type LucideIcon } from "lucide-react"

import type { BudgetStatus } from "@/types"

/**
 * Apparence des trois états d'un budget (US-016, EF-E01), partagée par la liste, le dashboard et l'alerte.
 * Les seuils sont dans `getStatus`. ENF-U04 : toujours icône et texte, jamais la couleur seule.
 * L'orange foncé (`warning-700`) est réservé au texte, l'orange vif aux fonds et aux barres.
 */
export const BUDGET_STATUS_UI: Record<
  BudgetStatus,
  { icon: LucideIcon; label: string; text: string; badge: string; bar: string }
> = {
  ok: {
    icon: Check,
    label: "Dans le budget",
    text: "text-success",
    badge: "bg-success-100 text-success",
    bar: "bg-success",
  },
  warning: {
    icon: TriangleAlert,
    label: "Presque atteint",
    text: "text-warning-700",
    badge: "bg-warning text-warning-foreground",
    bar: "bg-warning",
  },
  over: {
    icon: CircleAlert,
    label: "Dépassé",
    text: "text-destructive",
    badge: "bg-destructive/10 text-destructive",
    bar: "bg-destructive",
  },
}
