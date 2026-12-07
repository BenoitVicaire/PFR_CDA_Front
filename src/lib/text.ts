/** Texte sans casse ni accents, pour comparer ou rechercher (« Épicerie » → « epicerie »). */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}

/**
 * Cherche `query` dans `text` sans tenir compte de la casse ni des accents (EF-B04).
 *
 * @returns les positions de début et de fin dans le texte **d'origine** (composé, NFC), ou null.
 */
export function findMatch(text: string, query: string): [number, number] | null {
  const wanted = normalizeText(query.trim())
  if (!wanted) return null

  // Retirer les accents peut changer la longueur : on retient d'où vient chaque caractère comparé.
  let searchable = ""
  const origins: [number, number][] = []
  let position = 0
  for (const character of text.normalize("NFC")) {
    const end = position + character.length
    for (const normalized of normalizeText(character)) {
      searchable += normalized
      for (let unit = 0; unit < normalized.length; unit++) origins.push([position, end])
    }
    position = end
  }

  const index = searchable.indexOf(wanted)
  return index < 0 ? null : [origins[index][0], origins[index + wanted.length - 1][1]]
}
