import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useCategories } from "@/hooks/useCategories"
import { formatCents } from "@/lib/format"
import { cn } from "@/lib/utils"
import { BUDGET_STATUS_UI } from "@/features/budgets/budget-status"
import { getPercent, getSpentCents } from "@/features/budgets/budget-utils"
import type { Budget, Category, Operation } from "@/types"

interface OverBudgetAlertProps {
  over: Budget[]
  warning: Budget[]
  operations: Operation[]
}

interface BudgetAlertTableProps {
  title: string
  status: "over" | "warning"
  budgets: Budget[]
  operations: Operation[]
  categoryById: Map<string, Category>
}

// ENF-U04 : chaque groupe est identifié par une icône et un titre, pas seulement par sa couleur.
function BudgetAlertTable({ title, status, budgets, operations, categoryById }: BudgetAlertTableProps) {
  if (budgets.length === 0) return null
  const { icon: Icon, text } = BUDGET_STATUS_UI[status]

  return (
    <section>
      <h3 className={cn("flex items-center justify-center gap-2 text-lg font-semibold", text)}>
        <Icon className="size-5" aria-hidden="true" />
        {title}
      </h3>
      <Table className="text-primary">
        <TableHeader className="[&_th]:text-muted-foreground">
          <TableRow>
            <TableHead>Catégorie</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Dépensé</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Plafond</TableHead>
            <TableHead className="text-right">Consommé</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {budgets.map((budget) => {
            const spentCents = getSpentCents(budget, operations)
            return (
              <TableRow key={budget.id}>
                <TableCell>
                  {categoryById.get(budget.categoryId)?.name}
                  {/* Sous 640 px, les montants passent sous le nom pour tenir à l'écran (ENF-C02). */}
                  <span className="block text-xs text-muted-foreground sm:hidden">
                    {formatCents(spentCents)} sur {formatCents(budget.capCents)}
                  </span>
                </TableCell>
                <TableCell className="hidden text-right sm:table-cell">{formatCents(spentCents)}</TableCell>
                <TableCell className="hidden text-right sm:table-cell">{formatCents(budget.capCents)}</TableCell>
                <TableCell className={cn("text-right font-semibold", text)}>
                  {getPercent(spentCents, budget.capCents)} %
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </section>
  )
}

/** Bandeau des budgets dépassés ou à surveiller, avec le détail dans une fenêtre (US-016, EF-E01). */
export function OverBudgetAlert({ over, warning, operations }: OverBudgetAlertProps) {
  const overCount = over.length
  const warningCount = warning.length
  const { categoryById } = useCategories()

  if (overCount === 0 && warningCount === 0) return null

  const banner = BUDGET_STATUS_UI[overCount > 0 ? "over" : "warning"]

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-warning bg-warning-100 px-3.5 py-3 text-left hover:bg-warning-100/70"
        >
          <banner.icon
            className={cn("size-5 shrink-0", overCount > 0 ? "text-destructive" : "text-warning-700")}
            aria-hidden="true"
          />
          <div className="flex flex-1 flex-col text-sm font-medium">
            {overCount > 0 && (
              <span className="text-destructive">
                {overCount} {overCount > 1 ? "catégories" : "catégorie"} en dépassement
              </span>
            )}
            {warningCount > 0 && (
              <span className="text-warning-700">
                {warningCount} {warningCount > 1 ? "catégories" : "catégorie"} à surveiller
              </span>
            )}
          </div>
          <span className="shrink-0 text-xs font-semibold text-warning-700">Voir →</span>
        </button>
      </DialogTrigger>
      {/* grid-cols-1 : empêche un contenu large d'élargir la fenêtre au-delà de l'écran. */}
      <DialogContent className="grid-cols-1">
        <DialogHeader>
          <DialogTitle>Alertes de budget</DialogTitle>
          <DialogDescription>Budgets dépassés ou proches de leur plafond.</DialogDescription>
        </DialogHeader>
        <BudgetAlertTable
          title="Dépassements"
          status="over"
          budgets={over}
          operations={operations}
          categoryById={categoryById}
        />
        <BudgetAlertTable
          title="À surveiller"
          status="warning"
          budgets={warning}
          operations={operations}
          categoryById={categoryById}
        />
      </DialogContent>
    </Dialog>
  )
}
