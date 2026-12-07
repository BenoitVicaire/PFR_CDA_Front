import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
  type WriteBatch,
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import type { CategoryService } from "@/services/category-service"
import type { Category } from "@/types"

/** Nombre maximal d'écritures dans un lot Firestore. */
const BATCH_SIZE = 500

function usedBy(userId: string, name: "operations" | "budgets", categoryId: string) {
  return getDocs(query(collection(db, "users", userId, name), where("categoryId", "==", categoryId)))
}

function categoriesRef(userId: string) {
  return collection(db, "users", userId, "categories")
}

export const firebaseCategoryService: CategoryService = {
  async list(userId) {
    const snapshot = await getDocs(categoriesRef(userId))
    return snapshot.docs.map((document) => ({ id: document.id, ...document.data() }) as Category)
  },

  async create(userId, data) {
    await addDoc(categoriesRef(userId), data)
  },

  async createMany(userId, data) {
    const batch = writeBatch(db)
    data.forEach((category) => batch.set(doc(categoriesRef(userId)), category))
    await batch.commit()
  },

  async update(userId, categoryId, data) {
    await updateDoc(doc(db, "users", userId, "categories", categoryId), data)
  },

  async delete(userId, categoryId, fallbackCategoryId) {
    const reference = doc(db, "users", userId, "categories", categoryId)
    const snapshot = await getDoc(reference)
    if (snapshot.data()?.isDefault) throw new Error("Une catégorie par défaut ne peut pas être supprimée")

    const [operations, budgets] = await Promise.all([
      usedBy(userId, "operations", categoryId),
      usedBy(userId, "budgets", categoryId),
    ])
    const writes: ((batch: WriteBatch) => void)[] = [
      ...operations.docs.map(
        (item) => (batch: WriteBatch) => batch.update(item.ref, { categoryId: fallbackCategoryId }),
      ),
      ...budgets.docs.map((item) => (batch: WriteBatch) => batch.delete(item.ref)),
      // En dernier : si un lot échoue, la catégorie existe encore et la suppression peut être relancée.
      (batch: WriteBatch) => batch.delete(reference),
    ]
    for (let start = 0; start < writes.length; start += BATCH_SIZE) {
      const batch = writeBatch(db)
      writes.slice(start, start + BATCH_SIZE).forEach((write) => write(batch))
      await batch.commit()
    }
  },
}
