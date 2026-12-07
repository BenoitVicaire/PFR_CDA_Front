import { z } from "zod"

// EF-C01 : nom de 2 à 30 caractères ; l'unicité dépend des données, elle est vérifiée à l'enregistrement.
export const categorySchema = z.object({
  name: z.string().trim().min(2, "2 caractères minimum").max(30, "30 caractères maximum"),
  type: z.enum(["income", "expense"]),
  icon: z.string().min(1, "Icône requise"),
  color: z.string().min(1, "Couleur requise"),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
