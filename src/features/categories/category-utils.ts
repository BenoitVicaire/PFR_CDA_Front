import type { Category, OperationType } from "@/types"

/** Compare les noms sans tenir compte de la casse, des accents ni des espaces autour. */
function normalizeName(name: string): string {
  return name.trim().normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
}

/** EF-C01 : un nom est unique par utilisateur. `exceptId` ignore la catégorie en cours de modification. */
export function isNameTaken(categories: Category[], name: string, exceptId?: string): boolean {
  const wanted = normalizeName(name)
  return categories.some((category) => category.id !== exceptId && normalizeName(category.name) === wanted)
}

// Catégories de repli à la suppression : « Divers » pour une dépense (EF-C01), son équivalent pour un revenu.
const FALLBACK_NAMES: Record<OperationType, string> = { expense: "Divers", income: "Autre revenu" }

export function getFallbackCategory(categories: Category[], type: OperationType): Category | undefined {
  return categories.find((category) => category.isDefault && category.name === FALLBACK_NAMES[type])
}

/** Une catégorie de repli est retrouvée par son nom : celui-ci ne peut donc pas être modifié. */
export function isFallbackCategory(category: Category): boolean {
  return category.isDefault && category.name === FALLBACK_NAMES[category.type]
}
