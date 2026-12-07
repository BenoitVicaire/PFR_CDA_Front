import type { YearMonth } from "./operation"

export interface Budget {
  id: string
  categoryId: string
  month: YearMonth
  capCents: number
}

export type BudgetStatus = "ok" | "warning" | "over"
