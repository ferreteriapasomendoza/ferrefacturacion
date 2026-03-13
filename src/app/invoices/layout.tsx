import { AppSidebar } from "@/components/layout/app-sidebar"

export default function InvoicesLayout({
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