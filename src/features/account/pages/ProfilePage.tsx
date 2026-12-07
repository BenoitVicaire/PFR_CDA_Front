import { DataExportSection } from "@/features/account/DataExportSection"
import { DeleteAccountSection } from "@/features/account/DeleteAccountSection"
import { ProfileInfoSection } from "@/features/account/ProfileInfoSection"

export function ProfilePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-semibold text-primary">Profil</h1>
      <ProfileInfoSection />
      <DataExportSection />
      <DeleteAccountSection />
    </div>
  )
}
