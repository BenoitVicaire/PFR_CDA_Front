import { collection, getDocs, writeBatch } from "firebase/firestore"

import { db } from "@/lib/firebase"

// Firestore ne supprime pas les sous-collections avec leur parent : toute nouvelle collection est à ajouter ici.
const USER_COLLECTIONS = ["categories", "operations", "budgets"]
/** Nombre maximal d'écritures dans un lot Firestore. */
const BATCH_SIZE = 500

/** Supprime réellement tous les documents d'un utilisateur (US-005, EF-A05). */
export async function deleteUserData(userId: string) {
  for (const name of USER_COLLECTIONS) {
    const { docs } = await getDocs(collection(db, "users", userId, name))
    for (let start = 0; start < docs.length; start += BATCH_SIZE) {
      const batch = writeBatch(db)
      docs.slice(start, start + BATCH_SIZE).forEach((document) => batch.delete(document.ref))
      await batch.commit()
    }
  }
}
