import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCategories } from "@/hooks/useCategories"

import { toLocalMonth } from "@/lib/date"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { DuplicateBudgetError } from "@/features/budgets/errors"
import { budgetSchema, type BudgetFormInput, type BudgetFormValues } from "@/features/budgets/schemas"
import { useState } from "react"
import { MonthPicker } from "@/components/MonthPicker"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"

interface BudgetFormProps {
  defaultValues?: Partial<BudgetFormInput>
  submitLabel: string
  editMode?: boolean
  onSubmit: (values: BudgetFormValues) => Promise<void>
  onCancel: () => void
}

export function BudgetForm({ defaultValues, submitLabel, onSubmit, onCancel, editMode }: BudgetFormProps) {
  const { categories } = useCategories()
  const [formError, setFormError] = useState<string | null>(null)
  const currentMonth = toLocalMonth()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormInput, unknown, BudgetFormValues>({
    defaultValues: {
      categoryId: "",
      month: currentMonth,
      amount: "",
      ...defaultValues,
    },
    resolver: zodResolver(budgetSchema),
  })

  async function submit(values: BudgetFormValues) {
    setFormError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      setFormError(error instanceof DuplicateBudgetError ? error.message : "Une erreur est survenue, réessayez.")
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.categoryId}>
          <FieldLabel htmlFor="categoryId" className="text-primary">
            Catégorie
          </FieldLabel>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={editMode}>
                <SelectTrigger id="categoryId" className="w-full" aria-invalid={!!errors.categoryId}>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  {categories
                    .filter((c) => c.type === "expense")
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.categoryId]} />
          <FieldDescription>À quelle catégorie voulez-vous assigner ce budget ?</FieldDescription>
        </Field>
        <Field data-invalid={!!errors.month}>
          <FieldLabel id="month-label" htmlFor="month" className="text-primary">
            Mois
          </FieldLabel>
          <Controller
            control={control}
            name="month"
            render={({ field }) => (
              <MonthPicker
                id="month"
                labelId="month-label"
                value={field.value}
                onChange={field.onChange}
                disabled={editMode}
              />
            )}
          />
          <FieldError errors={[errors.month]} />
        </Field>
        <Field data-invalid={!!errors.amount}>
          <FieldLabel htmlFor="amount" className="text-primary">
            Montant
          </FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="amount"
              type="number"
              step="0.01"
              aria-invalid={!!errors.amount}
              {...register("amount")}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>€</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <FieldError errors={[errors.amount]} />
          <FieldDescription>Le montant en € du budget</FieldDescription>
        </Field>
        {formError ? <FieldError>{formError}</FieldError> : null}
        <div className="flex gap-3">
          <Button type="button" variant="ghost" className="flex-1" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement…" : submitLabel}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
