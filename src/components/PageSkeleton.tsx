import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/**
 * État de chargement (P4-03 § 3) : des rectangles à la place du contenu attendu.
 * Les rectangles ne disent rien à un lecteur d'écran : le texte caché le fait.
 */
export function PageSkeleton({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" className={cn("flex w-full flex-col gap-3", className)}>
      <span className="sr-only">Chargement…</span>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-16 w-full" />
      ))}
    </div>
  )
}
