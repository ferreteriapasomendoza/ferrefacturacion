import { AppSidebar } from "@/components/layout/app-sidebar"

export default function SuppliersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AppSidebar />
      {children}
    </>
  )
}