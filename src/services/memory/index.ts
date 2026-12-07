// Mêmes exports que `@/services`, avec les doublures en mémoire : Vite le substitue en modes `e2e` et `test`.
export { memoryAuthService as authService } from "@/services/memory/auth.service"
export { memoryBudgetService as budgetService } from "@/services/memory/budget.service"
export { memoryCategoryService as categoryService } from "@/services/memory/category.service"
export { memoryOperationService as operationService } from "@/services/memory/operation.service"
