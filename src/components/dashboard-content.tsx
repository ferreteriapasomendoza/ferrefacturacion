"use client"

import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getDb, Invoice } from "@/lib/db"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts"
import { FileText, TrendingUp, AlertCircle, CheckCircle } from "lucide-react"

export function DashboardContent() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    setData(getDb())
  }, [])

  if (!data) return null

  const invoices: Invoice[] = data.invoices
  const totalAmount = invoices.reduce((acc, inv) => acc + inv.amount, 0)
  const pendingAmount = invoices.filter(i => i.status === 'Pendiente').reduce((acc, inv) => acc + inv.amount, 0)
  const paidAmount = invoices.filter(i => i.status === 'Pagado').reduce((acc, inv) => acc + inv.amount, 0)

  const chartData = [
    { name: 'Local A', total: invoices.filter(i => i.location === 'Local A').reduce((acc, inv) => acc + inv.amount, 0) },
    { name: 'Local B', total: invoices.filter(i => i.location === 'Local B').reduce((acc, inv) => acc + inv.amount, 0) },
  ]

  const statusData = [
    { name: 'Pagado', value: paidAmount, color: '#10b981' },
    { name: 'Pendiente', value: pendingAmount, color: '#f59e0b' },
  ]

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 px-4 border-b bg-card">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-xl font-semibold text-primary">InvoiceFlow Pro - Dashboard</h1>
      </header>
      
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Facturación Total</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalAmount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</div>
              <p className="text-xs text-muted-foreground">Total acumulado en facturas</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pagado</CardTitle>
              <CheckCircle className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{paidAmount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</div>
              <p className="text-xs text-emerald-600">Cobros/Pagos confirmados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendiente</CardTitle>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingAmount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</div>
              <p className="text-xs text-amber-600">Pendiente de regularización</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Facturas</CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{invoices.length}</div>
              <p className="text-xs text-muted-foreground">Documentos registrados</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Facturación por Local</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Estado de Pagos</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2 ml-4">
                {statusData.map((s) => (
                  <div key={s.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-sm">{s.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </SidebarInset>
  )
}