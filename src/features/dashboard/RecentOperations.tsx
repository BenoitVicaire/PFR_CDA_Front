import { formatCents } from "@/lib/format"

// Données de démonstration, remplacées par leur issue dédiée.
const RECENT_OPERATIONS = [
  { date: "15/07", label: "Courses Alimentation", amountCents: -4250 },
  { date: "14/07", label: "Salaire", amountCents: 240000 },
  { date: "13/07", label: "Loyer", amountCents: -90000 },
  { date: "12/07", label: "Netflix", amountCents: -1349 },
  { date: "11/07", label: "Cinéma", amountCents: -2000 },
]

export function RecentOperations() {
  return (
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-base font-semibold text-primary">Dernières opérations</h2>
        <div className="mt-3 flex flex-col gap-1">
          {RECENT_OPERATIONS.map((operation) => (
            <div key={operation.label} className="flex items-center gap-2 py-1.5 text-sm">
              <p className="w-10 shrink-0 text-xs font-medium text-muted-foreground">{operation.date}</p>
              <p className="flex-1 text-primary">{operation.label}</p>
              <p className={`font-semibold ${operation.amountCents >= 0 ? "text-success" : "text-destructive"}`}>
                {operation.amountCents >= 0 ? "+" : "-"}
                {formatCents(Math.abs(operation.amountCents))}
              </p>
            </div>
          ))}
        </div>
      </section>
  )
}
