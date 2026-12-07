import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  writeBatch,
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { BudgetService } from "@/services/budget-service"
import type { Budget } from "@/types"

function budgetsRef(userId: string) {
  return collection(db, "users", userId, "budgets")
}

export const firebaseBudgetService: BudgetService = {
  async list(userId, month) {
    const ref = month ? query(budgetsRef(userId), where("month", "==", month)) : budgetsRef(userId)
    const snapshot = await getDocs(ref)
    return snapshot.docs.map((document) => ({ id: document.id, ...document.data() }) as Budget)
  },

  async get(userId, budgetId) {
    const snapshot = await getDoc(doc(db, "users", userId, "budgets", budgetId))
    return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Budget) : null
  },

  async create(userId, data) {
    await addDoc(budgetsRef(userId), data)
  },

  async update(userId, budgetId, data) {
    await updateDoc(doc(db, "users", userId, "budgets", budgetId), data)
  },

  async delete(userId, budgetId) {
    await deleteDoc(doc(db, "users", userId, "budgets", budgetId))
  },

  async saveMany(userId, creations, updates) {
    // Un lot Firestore est atomique ; il accepte 500 écritures, bien plus qu'un budget par catégorie.
    const batch = writeBatch(db)
    creations.forEach((data) => batch.set(doc(budgetsRef(userId)), data))
    updates.forEach(({ id, capCents }) => batch.update(doc(db, "users", userId, "budgets", id), { capCents }))
    await batch.commit()
  },
}
