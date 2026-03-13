"use client"

import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getDb, Invoice, Supplier, Customer } from "@/lib/db"
import { ExternalLink, Search, Filter, Plus, Calendar as CalendarIcon } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export default function InvoicesPage() {
  const [db, setDb] = useState<any>(null)
  const [filters, setFilters] = useState({
    search: '',
    location: 'all',
    status: 'all',
  })

  useEffect(() => {
    setDb(getDb())
  }, [])

  if (!db) return null

  const filteredInvoices = db.invoices.filter((inv: Invoice) => {
    const supplier = db.suppliers.find((s: Supplier) => s.id === inv.supplierId)?.name || ''
    const customer = db.customers.find((c: Customer) => c.id === inv.customerId)?.name || ''
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(filters.search.toLowerCase()) || 
                         supplier.toLowerCase().includes(filters.search.toLowerCase()) ||
                         customer.toLowerCase().includes(filters.search.toLowerCase())
    const matchesLocation = filters.location === 'all' || inv.location === filters.location
    const matchesStatus = filters.status === 'all' || inv.status === filters.status
    
    return matchesSearch && matchesLocation && matchesStatus
  })

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-card">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold text-primary">Listado de Facturas</h1>
        </div>
        <Button asChild className="bg-accent hover:bg-accent/90">
          <Link href="/invoices/new">
            <Plus className="mr-2 h-4 w-4" /> Nueva Factura
          </Link>
        </Button>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium">Buscar</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Número, Proveedor, Cliente..." 
                className="pl-9"
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Local</label>
            <Select value={filters.location} onValueChange={(v) => setFilters({...filters, location: v})}>
              <SelectTrigger>
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los locales</SelectItem>
                <SelectItem value="Local A">Local A</SelectItem>
                <SelectItem value="Local B">Local B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Estado</label>
            <Select value={filters.status} onValueChange={(v) => setFilters({...filters, status: v})}>
              <SelectTrigger>
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="Pendiente">Pendiente</SelectItem>
                <SelectItem value="Pagado">Pagado</SelectItem>
                <SelectItem value="Vencido">Vencido</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" className="flex gap-2">
            <CalendarIcon className="h-4 w-4" /> Filtrar Fecha
          </Button>
        </div>

        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nº Factura</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Proveedor</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Local</TableHead>
                <TableHead>Importe</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Drive</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv: Invoice) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.invoiceNumber}</TableCell>
                    <TableCell>{new Date(inv.date).toLocaleDateString()}</TableCell>
                    <TableCell>{db.suppliers.find((s: any) => s.id === inv.supplierId)?.name}</TableCell>
                    <TableCell>{db.customers.find((c: any) => c.id === inv.customerId)?.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{inv.location}</Badge>
                    </TableCell>
                    <TableCell>{inv.amount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</TableCell>
                    <TableCell>
                      <Badge className={
                        inv.status === 'Pagado' ? 'bg-emerald-100 text-emerald-700' : 
                        inv.status === 'Pendiente' ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'
                      }>
                        {inv.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {inv.driveUrl && (
                          <a href={inv.driveUrl} target="_blank" rel="noopener noreferrer" title="Ver Factura">
                            <ExternalLink className="h-4 w-4 text-primary" />
                          </a>
                        )}
                        {inv.paymentUrl && (
                          <a href={inv.paymentUrl} target="_blank" rel="noopener noreferrer" title="Ver Comprobante">
                            <FileText className="h-4 w-4 text-accent" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    No se encontraron facturas con los filtros seleccionados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </SidebarInset>
  )
}