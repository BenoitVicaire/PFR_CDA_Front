// Dates en heure locale : toISOString() renvoie la date UTC, fausse entre minuit et 2 h en France.

/** Date au format "YYYY-MM-DD", en heure locale. */
export function toLocalDate(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

/** Mois au format "YYYY-MM", en heure locale. */
export function toLocalMonth(date: Date = new Date()): string {
  return toLocalDate(date).slice(0, 7)
}

/** Décale un mois "YYYY-MM" de `delta` mois (négatif pour reculer). */
export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split("-").map(Number)
  return toLocalMonth(new Date(year, monthNumber - 1 + delta, 1))
}

/** "2026-11-05" → "05/11/2026". Simple découpage : aucun risque de décalage de fuseau. */
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-")
  return `${day}/${month}/${year}`
}

/** "2026-11" → "novembre 2026". */
export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number)
  return new Date(year, monthNumber - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
}
