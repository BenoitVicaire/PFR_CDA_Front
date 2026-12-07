import { createDemoData, createEmptyData, DEMO_USER, type UserData } from "./seed"

const dataByUser = new Map<string, UserData>()
let sequence = 0

/**
 * Renvoie les données en mémoire d'un utilisateur, en les initialisant à la première lecture.
 * Le compte de démonstration reçoit le jeu de données complet, les autres un espace vide.
 * Les données vivent le temps du chargement de la page : un rechargement les réinitialise.
 */
export function getUserData(userId: string): UserData {
  // Les tests e2e posent ce drapeau pour simuler une panne réseau ou un refus de droits.
  if ((window as Window & { e2eFailServices?: boolean }).e2eFailServices) {
    throw new Error("Panne simulée")
  }
  let data = dataByUser.get(userId)
  if (!data) {
    data = userId === DEMO_USER.id ? createDemoData() : createEmptyData()
    dataByUser.set(userId, data)
  }
  return data
}

/** Remet les données dans leur état initial entre deux tests unitaires. */
export function resetData() {
  dataByUser.clear()
}

export function deleteUserData(userId: string) {
  getUserData(userId) // lève la même panne simulée que les autres accès
  dataByUser.delete(userId)
}

/** Génère un identifiant unique, à la manière d'un identifiant de document Firestore. */
export function nextId(prefix: string): string {
  sequence += 1
  // « new » : ne jamais retomber sur un identifiant du jeu de démonstration (cat-1 à cat-12).
  return `${prefix}-new-${sequence}`
}
