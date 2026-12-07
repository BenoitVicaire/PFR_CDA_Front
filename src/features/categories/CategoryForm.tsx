import { zodResolver } from "@hookform/resolvers/zod"
import { Check } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CATEGORY_COLORS } from "@/features/categories/category-colors"
import { CATEGORY_ICON_OPTIONS } from "@/features/categories/category-icons"
import { DuplicateCategoryError } from "@/features/categories/errors"
import { categorySchema, type CategoryFormValues } from "@/features/categories/schemas"

interface CategoryFormProps {
  defaultValues?: CategoryFormValues
  submitLabel: string
  /** Catégorie de repli : son nom ne change pas. */
  lockName?: boolean
  /** En modification : changer le type rendrait incohérentes les opérations déjà classées. */
  lockType?: boolean
  onSubmit: (values: CategoryFormValues) => Promise<void>
  onCancel: () => void
}

export function CategoryForm({
  defaultValues,
  submitLabel,
  lockName,
  lockType,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: defaultValues ?? { name: "", type: "expense", icon: "shopping-cart", color: "category-1" },
  })

  async function submit(values: CategoryFormValues) {
    setFormError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      setFormError(error instanceof DuplicateCategoryError ? error.message : "Une erreur est survenue, réessayez.")
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <FieldGroup className="gap-5">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name" className="text-primary">
            Nom
          </FieldLabel>
          <Input id="name" aria-invalid={!!errors.name} readOnly={lockName} {...register("name")} />
          {lockName ? (
            <FieldDescription>Ce nom est réservé : la catégorie recueille les opérations réaffectées.</FieldDescription>
          ) : null}
          <FieldError errors={[errors.name]} />
        </Field>

        <FieldSet disabled={lockType}>
          <FieldLegend variant="label" className="text-primary">
            Type
          </FieldLegend>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <RadioGroup
                className="flex flex-row gap-6"
                value={field.value}
                onValueChange={field.onChange}
                disabled={lockType}
              >
                <label className="flex items-center gap-2 text-sm text-primary">
                  <RadioGroupItem value="expense" />
                  Dépense
                </label>
                <label className="flex items-center gap-2 text-sm text-primary">
                  <RadioGroupItem value="income" />
                  Revenu
                </label>
              </RadioGroup>
            )}
          />
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label" className="text-primary">
            Icône
          </FieldLegend>
          <Controller
            control={control}
            name="icon"
            render={({ field }) => (
              <ToggleGroup
                type="single"
                variant="outline"
                aria-label="Icône"
                className="w-full flex-wrap"
                value={field.value}
                // Un second clic désélectionnerait : on garde toujours une icône.
                onValueChange={(value) => value && field.onChange(value)}
              >
                {CATEGORY_ICON_OPTIONS.map(({ id, label, icon: Icon }) => (
                  <ToggleGroupItem
                    key={id}
                    value={id}
                    aria-label={label}
                    title={label}
                    className="data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    <Icon aria-hidden="true" />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          />
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label" className="text-primary">
            Couleur
          </FieldLegend>
          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <ToggleGroup
                type="single"
                aria-label="Couleur"
                className="w-full flex-wrap"
                value={field.value}
                onValueChange={(value) => value && field.onChange(value)}
              >
                {CATEGORY_COLORS.map(({ id, label }) => (
                  <ToggleGroupItem key={id} value={id} aria-label={label} title={label} className="p-0">
                    {/* ENF-U04 : la couleur choisie est aussi signalée par une coche. */}
                    <span
                      className="flex size-7 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: `var(--${id})` }}
                    >
                      {field.value === id ? <Check aria-hidden="true" /> : null}
                    </span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          />
        </FieldSet>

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
