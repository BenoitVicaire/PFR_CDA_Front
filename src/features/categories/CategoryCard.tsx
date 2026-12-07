import { X } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

/** Cadre commun aux écrans de création et de modification d'une catégorie. */
export function CategoryCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-sm px-4 py-8">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-primary">{title}</h1>
          <Link to="/categories" aria-label="Fermer" className="text-muted-foreground hover:text-primary">
            <X className="size-5" />
          </Link>
        </div>
        {children}
      </div>
    </div>
  )
}
