"use client"

import { DashboardContent } from "@/components/dashboard-content"
import { AppSidebar } from "@/components/layout/app-sidebar"

export default function Home() {
  return (
    <>
      <AppSidebar />
      <DashboardContent />
    </>
  )
}