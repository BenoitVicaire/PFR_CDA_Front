// Point d'entrée unique des services (DC-001) : les écrans n'importent que `@/services`.
// Ils désignent l'API Laravel ; les modes `test` et `e2e` leur substituent la version en mémoire.
export { laravelAuthService as authService } from "@/services/laravel/auth.service"
export { laravelBudgetService as budgetService } from "@/services/laravel/budget.service"
export { laravelCategoryService as categoryService } from "@/services/laravel/category.service"
export { laravelOperationService as operationService } from "@/services/laravel/operation.service"
