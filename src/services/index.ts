// Point d'entrée unique des services (DC-001) : les écrans n'importent que `@/services`.
// Passer à Laravel revient à changer les implémentations désignées ici.
export { firebaseAuthService as authService } from "@/services/firebase/auth.service"
export { firebaseBudgetService as budgetService } from "@/services/firebase/budget.service"
export { firebaseCategoryService as categoryService } from "@/services/firebase/category.service"
export { firebaseOperationService as operationService } from "@/services/firebase/operation.service"
