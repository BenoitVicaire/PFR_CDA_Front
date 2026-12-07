// EF-C01 : le nom d'une catégorie est unique par utilisateur.
export class DuplicateCategoryError extends Error {
  constructor() {
    super("Une catégorie porte déjà ce nom.")
    this.name = "DuplicateCategoryError"
  }
}
