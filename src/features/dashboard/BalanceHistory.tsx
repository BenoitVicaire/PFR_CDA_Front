import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts"

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getBalanceHistory } from "@/features/dashboard/dashboard-utils"
import { formatMonth } from "@/lib/date"
import { formatCents } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Operation } from "@/types"

const CHART_CONFIG = { cents: { label: "Solde", color: "var(--primary)" } } satisfies ChartConfig

const signed = (cents: number) => `${cents > 0 ? "+" : ""}${formatCents(cents)}`
const shortMonth = (month: string) => new Date(`${month}-01T00:00`).toLocaleDateString("fr-FR", { month: "short" })
const euros = (cents: number) => `${(cents / 100).toLocaleString("fr-FR")} €`

interface BalanceHistoryProps {
  operations: Operation[]
  /** Dernier mois de la série, "YYYY-MM". */
  endMonth: string
}

/**
 * Solde net des 12 derniers mois (US-018, EF-F02) : courbe avec montant au survol,
 * et les mêmes valeurs dans un tableau visible, lisible sans le graphique.
 */
export function BalanceHistory({ operations, endMonth }: BalanceHistoryProps) {
  const data = getBalanceHistory(operations, endMonth)

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Solde des 12 derniers mois</h2>
      <p className="text-sm text-muted-foreground">Solde = revenus − dépenses de chaque mois.</p>
      <ChartContainer config={CHART_CONFIG} className="mt-3 aspect-auto h-48 w-full">
        <LineChart data={data} accessibilityLayer={false} margin={{ top: 8, right: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={shortMonth}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            fontSize={10}
          />
          <YAxis tickFormatter={euros} tickLine={false} axisLine={false} width={64} fontSize={10} />
          {/* La ligne du zéro sépare les mois en excédent des mois en déficit. */}
          <ReferenceLine y={0} stroke="var(--muted-foreground)" />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => formatMonth(payload[0].payload.month)}
                formatter={(value) => <span className="font-medium">Solde : {signed(Number(value))}</span>}
              />
            }
          />
          <Line dataKey="cents" stroke="var(--color-cents)" strokeWidth={2} isAnimationActive={false} />
        </LineChart>
      </ChartContainer>
      <Table className="mt-3">
        <TableCaption className="sr-only">Solde par mois</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Mois</TableHead>
            <TableHead scope="col" className="text-right">
              Solde
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* Le mois le plus récent d'abord : c'est celui qu'on cherche. */}
          {data.toReversed().map(({ month, cents }) => (
            <TableRow key={month}>
              <TableHead scope="row" className="font-normal first-letter:uppercase">
                {formatMonth(month)}
              </TableHead>
              <TableCell className={cn("text-right", cents < 0 && "text-destructive", cents > 0 && "text-success")}>
                {signed(cents)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}
