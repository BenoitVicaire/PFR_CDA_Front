import { PageLayout } from "@/components/PageLayout"
import { DataExportSection } from "@/features/account/DataExportSection"
import { DeleteAccountSection } from "@/features/account/DeleteAccountSection"
import { ProfileInfoSection } from "@/features/account/ProfileInfoSection"

export function ProfilePage() {
  return (
    <PageLayout title="Profil">
      <ProfileInfoSection />
      <DataExportSection />
      <DeleteAccountSection />
    </PageLayout>
  )
}
