import { Search } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import { Highlight } from "@/components/Highlight"
import { LoadError } from "@/components/LoadError"
import { MonthPicker } from "@/components/MonthPicker"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/hooks/useAuth"
import { firebaseOperationService } from "@/services/firebase/operation.service"
import { useCategories } from "@/hooks/useCategories"
import { formatDate, toLocalMonth } from "@/lib/date"
import { findMatch } from "@/lib/text"
import type { Operation } from "@/types"
import { PageSkeleton } from "@/components/PageSkeleton"

const PAGE_SIZE = 25

const CURRENCY = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" })

type SortOption = "date-desc" | "date-asc" | "amount-desc" | "amount-asc"

export function OperationsListPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [operations, setOperations] = useState<Operation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { categories, categoryById, loading: categoriesLoading, error: categoriesError } = useCategories()

  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all")
  // Filtres initiaux transmis par la légende du camembert du dashboard (EF-F03).
  const initialFilters = useLocation().state as { categoryId?: string; month?: string } | null
  const [categoryFilter, setCategoryFilter] = useState<string>(initialFilters?.categoryId ?? "all")
  // US-009 : le mois en cours par défaut ; « Tous les mois » reste proposé dans le sélecteur.
  const [monthFilter, setMonthFilter] = useState<string>(initialFilters?.month ?? toLocalMonth())
  const [sort, setSort] = useState<SortOption>("date-desc")
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (!user) return
    firebaseOperationService
      .list(user.id)
      .then(setOperations)
      .catch(() => setError("Impossible de charger les opérations."))
      .finally(() => setLoading(false))
  }, [user])

  function updateSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function updateTypeFilter(value: "all" | "income" | "expense") {
    setTypeFilter(value)
    setPage(1)
  }

  function updateCategoryFilter(value: string) {
    setCategoryFilter(value)
    setPage(1)
  }

  function updateMonthFilter(value: string) {
    setMonthFilter(value)
    setPage(1)
  }

  const filtered = useMemo(() => {
    return (
      operations
        .filter((operation) => !operation.deletedAt)
        .filter((operation) => typeFilter === "all" || operation.type === typeFilter)
        .filter((operation) => categoryFilter === "all" || operation.categoryId === categoryFilter)
        .filter((operation) => !monthFilter || operation.date.startsWith(monthFilter))
        // US-010 : la recherche porte sur le libellé et se cumule avec les filtres.
        .filter((operation) => !search.trim() || findMatch(operation.label ?? "", search) !== null)
    )
  }, [operations, typeFilter, categoryFilter, monthFilter, search])

  const sorted = useMemo(() => {
    const items = [...filtered]
    items.sort((a, b) => {
      switch (sort) {
        case "date-asc":
          return a.date.localeCompare(b.date)
        case "amount-desc":
          return b.amountCents - a.amountCents
        case "amount-asc":
          return a.amountCents - b.amountCents
        default:
          return b.date.localeCompare(a.date)
      }
    })
    return items
  }, [filtered, sort])

  const total = useMemo(
    () => filtered.reduce((sum, op) => sum + (op.type === "income" ? op.amountCents : -op.amountCents), 0),
    [filtered],
  )

  // US-009 : somme des dépenses correspondant aux filtres, toutes pages confondues.
  const expenseTotal = useMemo(
    () => filtered.reduce((sum, op) => sum + (op.type === "expense" ? op.amountCents : 0), 0),
    [filtered],
  )

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const pageItems = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold text-primary text-center">Opérations</h1>

      {/* Option de tri et de recherche */}
      {/* Types */}
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <InputGroup className="w-full bg-card">
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Rechercher dans les libellés"
            placeholder="Rechercher dans les libellés…"
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
          />
        </InputGroup>
        <Select value={typeFilter} onValueChange={(value) => updateTypeFilter(value as typeof typeFilter)}>
          <SelectTrigger aria-label="Filtrer par type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous types</SelectItem>
            <SelectItem value="income">Revenus</SelectItem>
            <SelectItem value="expense">Dépenses</SelectItem>
          </SelectContent>
        </Select>

        {/* Catégories */}
        <Select value={categoryFilter} onValueChange={updateCategoryFilter}>
          <SelectTrigger aria-label="Filtrer par catégorie">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Mois */}
        <MonthPicker value={monthFilter} onChange={updateMonthFilter} />

        {/* Date */}
        <Select value={sort} onValueChange={(value) => setSort(value as SortOption)}>
          <SelectTrigger aria-label="Trier les opérations">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date-desc">Date (récent → ancien)</SelectItem>
            <SelectItem value="date-asc">Date (ancien → récent)</SelectItem>
            <SelectItem value="amount-desc">Montant (décroissant)</SelectItem>
            <SelectItem value="amount-asc">Montant (croissant)</SelectItem>
          </SelectContent>
        </Select>

        {/* Bouton ajouter */}
        <Button asChild className="ml-auto">
          <Link to="/operations/new">Ajouter</Link>
        </Button>
      </div>

      {loading || categoriesLoading ? (
        <PageSkeleton rows={5} className="mt-6" />
      ) : error || categoriesError ? (
        <div className="mt-6">
          <LoadError message={error ?? categoriesError!} />
        </div>
      ) : (
        <Card className="mt-6">
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="hidden sm:table-cell">Catégorie</TableHead>
                  <TableHead className="hidden sm:table-cell">Libellé</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((operation) => (
                  // Toute la ligne ouvre le détail à la souris ; au clavier, c'est le lien sur la date.
                  <TableRow
                    key={operation.id}
                    className="cursor-pointer"
                    onClick={(event) => {
                      // Un clic sur le lien navigue déjà : ne pas empiler deux fois la page dans l'historique.
                      if (!(event.target as HTMLElement).closest("a")) navigate(`/operations/${operation.id}`)
                    }}
                  >
                    {/* max-w-0 w-full : sur mobile la colonne prend la place restante et son texte est tronqué. */}
                    <TableCell className="w-full max-w-0 sm:w-auto sm:max-w-none">
                      <Link to={`/operations/${operation.id}`} className="block font-medium text-primary">
                        {formatDate(operation.date)}
                      </Link>
                      {/* Sous 640 px, catégorie et libellé passent sous la date pour garder le montant visible. */}
                      <span className="block truncate text-xs text-muted-foreground sm:hidden">
                        {categoryById.get(operation.categoryId)?.name ?? "—"}
                        {operation.label ? (
                          <>
                            {" · "}
                            <Highlight text={operation.label} query={search} />
                          </>
                        ) : null}
                      </span>
                    </TableCell>
                    <TableCell className="hidden font-medium text-primary sm:table-cell">
                      {categoryById.get(operation.categoryId)?.name ?? "—"}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {operation.label ? <Highlight text={operation.label} query={search} /> : "—"}
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${operation.type === "income" ? "text-success" : "text-destructive"}`}
                    >
                      {operation.type === "income" ? "+" : "-"}
                      {CURRENCY.format(operation.amountCents / 100)}
                    </TableCell>
                  </TableRow>
                ))}
                {pageItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Aucune opération.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div className="font-medium text-primary">
                <p>
                  Total des dépenses : <span className="text-destructive">{CURRENCY.format(expenseTotal / 100)}</span>
                </p>
                <p className="text-sm">
                  Solde :{" "}
                  <span className={total >= 0 ? "text-success" : "text-destructive"}>
                    {CURRENCY.format(total / 100)}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Précédent
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} / {pageCount}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pageCount}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Suivant
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
