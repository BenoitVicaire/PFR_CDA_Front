import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatMonth, shiftMonth } from "@/lib/date"

interface MonthSwitcherProps {
  month: string
  min: string
  max: string
  onChange: (month: string) => void
}

/** Navigation mois par mois, bornée entre `min` et `max` au format "YYYY-MM" (US-017, EF-F01). */
export function MonthSwitcher({ month, min, max, onChange }: MonthSwitcherProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Mois précédent"
        disabled={month <= min}
        onClick={() => onChange(shiftMonth(month, -1))}
      >
        <ChevronLeft />
      </Button>
      <p aria-live="polite" className="min-w-44 text-center text-lg font-medium tracking-wide text-primary uppercase">
        {formatMonth(month)}
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Mois suivant"
        disabled={month >= max}
        onClick={() => onChange(shiftMonth(month, 1))}
      >
        <ChevronRight />
      </Button>
    </div>
  )
}
