import type { Budget, Operation } from "@/types"

/** Opération de test : une dépense de mars 2026, à ajuster selon le cas. */
export function operation(overrides: Partial<Operation> = {}): Operation {
  return {
    id: crypto.randomUUID(),
    type: "expense",
    amountCents: 1000,
    date: "2026-03-10",
    label: null,
    categoryId: "food",
    deletedAt: null,
    ...overrides,
  }
}

export function budget(overrides: Partial<Budget> = {}): Budget {
  return { id: crypto.randomUUID(), categoryId: "food", month: "2026-03", capCents: 10000, ...overrides }
}
