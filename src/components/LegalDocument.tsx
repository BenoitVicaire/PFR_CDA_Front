import type { ReactNode } from "react"

import { LEGAL_INFO } from "@/lib/legal-info"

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

const MISSING_LABELS: Record<keyof typeof LEGAL_INFO, string> = {
  publisherName: "nom et prénom",
  contactEmail: "adresse e-mail",
  host: "nom, adresse et téléphone de l'hébergeur",
  dataHost: "hébergeur de l'API et de la base, et pays",
}

/** Valeur de `legal-info.ts`, ou mention « à compléter » mise en évidence tant qu'elle est vide. */
export function LegalInfo({ field }: { field: keyof typeof LEGAL_INFO }) {
  if (LEGAL_INFO[field]) return <>{LEGAL_INFO[field]}</>
  return (
    <mark className="rounded-sm bg-muted px-1 font-medium text-foreground">
      [à compléter : {MISSING_LABELS[field]}]
    </mark>
  )
}
