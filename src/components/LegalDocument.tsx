import type { ReactNode } from "react"

/** Mise en page commune des documents légaux (US-022, EF-G02). */
export function LegalDocument({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
      <h1 className="text-3xl font-bold text-primary">{title}</h1>
      {children}
    </article>
  )
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 text-sm leading-relaxed text-foreground">
      <h2 className="text-lg font-semibold text-primary">{title}</h2>
      {children}
    </section>
  )
}

/** Information que seul l'éditeur connaît : affichée en évidence tant qu'elle n'est pas renseignée. */
export function ToComplete({ label }: { label: string }) {
  return <mark className="rounded-sm bg-muted px-1 font-medium text-foreground">[à compléter : {label}]</mark>
}
