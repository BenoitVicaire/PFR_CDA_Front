import type { ReactNode } from "react"

/** Gabarit commun des pages principales : même largeur, même titre centré, même espacement. */
export function PageLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-center text-2xl font-bold text-primary">{title}</h1>
      <div className="mt-6 flex flex-col gap-4">{children}</div>
    </div>
  )
}
