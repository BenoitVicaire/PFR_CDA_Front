import type { ReactNode } from "react"

import { Logo } from "@/components/Logo"

interface StatusPageProps {
  title: string
  message: string
  /** Lien ou bouton de retour (ENF-F03 : jamais de cul-de-sac). */
  children: ReactNode
}

/** Écran plein page pour une route inconnue ou une erreur ; hors des layouts, qui peuvent être la cause de l'erreur. */
export function StatusPage({ title, message, children }: StatusPageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <Logo />
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-primary">{title}</h1>
        <p className="text-muted-foreground">{message}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </main>
  )
}
