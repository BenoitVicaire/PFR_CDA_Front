import { findMatch } from "@/lib/text"

/** Surligne la première occurrence recherchée dans un texte (US-010, EF-B04). */
export function Highlight({ text, query }: { text: string; query: string }) {
  const composed = text.normalize("NFC")
  const match = findMatch(composed, query)
  if (!match) return composed

  const [start, end] = match
  return (
    <>
      {composed.slice(0, start)}
      <mark className="rounded-sm bg-warning-100 text-foreground">{composed.slice(start, end)}</mark>
      {composed.slice(end)}
    </>
  )
}
