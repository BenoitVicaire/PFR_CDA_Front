import { TriangleAlert } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toAuthErrorMessage } from "@/features/auth/auth-errors"
import { useAuth } from "@/hooks/useAuth"

/** Zone dangereuse du profil : suppression définitive, confirmée par le mot de passe (US-005, EF-A05). */
export function DeleteAccountSection() {
  const { deleteAccount } = useAuth()
  const [open, setOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ password: string }>({ defaultValues: { password: "" } })

  function handleOpenChange(nextOpen: boolean) {
    // Une suppression en cours ne peut pas être abandonnée en fermant la fenêtre.
    if (isSubmitting) return
    setOpen(nextOpen)
    setFormError(null)
    reset()
  }

  async function onSubmit({ password }: { password: string }) {
    setFormError(null)
    try {
      // En cas de succès la session se ferme : RequireAuth renvoie vers la connexion.
      await deleteAccount(password)
    } catch (error) {
      setFormError(toAuthErrorMessage(error, "delete-account"))
    }
  }

  return (
    <section className="flex flex-col items-start gap-3 rounded-xl border border-destructive bg-card p-4">
      <h2 className="flex items-center gap-2 text-base font-semibold text-primary">
        <TriangleAlert className="size-4 text-destructive" aria-hidden="true" />
        Zone dangereuse
      </h2>
      <p className="text-sm text-muted-foreground">
        La suppression de votre compte est définitive et irréversible. Pensez à exporter vos données avant.
      </p>
      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogTrigger asChild>
          <Button type="button" variant="destructive">
            Supprimer mon compte
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer définitivement le compte ?</AlertDialogTitle>
            <AlertDialogDescription>
              Vos opérations, catégories et budgets seront effacés. Saisissez votre mot de passe pour confirmer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="delete-password">Mot de passe</FieldLabel>
              <Input
                id="delete-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password", { required: "Mot de passe requis" })}
              />
              <FieldError errors={[errors.password]} />
            </Field>
            {formError ? <FieldError>{formError}</FieldError> : null}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>Annuler</AlertDialogCancel>
              {/* Pas AlertDialogAction : la fenêtre doit rester ouverte si le mot de passe est faux. */}
              <Button type="submit" variant="destructive" disabled={isSubmitting}>
                {isSubmitting ? "Suppression…" : "Supprimer définitivement"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
