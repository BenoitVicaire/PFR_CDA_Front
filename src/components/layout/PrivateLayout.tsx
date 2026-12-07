import { Outlet } from "react-router-dom"

import { BottomNav } from "./BottomNav"
import { MobileHeader } from "./MobileHeader"
import { PrivateHeader } from "./PrivateHeader"
import { PublicFooter } from "./PublicFooter"
import { Toaster } from "@/components/ui/sonner"

export function PrivateLayout() {
  return (
    // pb-20 : laisse la place de BottomNav, fixée en bas sur mobile.
    <div className="flex min-h-dvh flex-col bg-background pb-20 md:pb-0">
      <PrivateHeader />
      <MobileHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
      <BottomNav />
      {/* P4-03 § 4 : confirmation en bas pendant 4 s, au-dessus de la barre de navigation mobile. */}
      <Toaster position="bottom-center" duration={4000} offset={{ bottom: 88 }} mobileOffset={{ bottom: 88 }} />
    </div>
  )
}
