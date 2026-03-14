
"use client"

import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getDb, Invoice, Supplier, Customer, updateInvoice, deleteInvoice } from "@/lib/db"
import { ExternalLink, Search, Filter, Plus, Calendar as CalendarIcon, Edit, Trash2, Save, Upload, Loader2, Link as LinkIcon, FileSearch } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"

export default function InvoicesPage() {
  const { toast } = useToast()
  const [db, setDb] = useState<any>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [filters, setFilters] = useState({
    search: '',
    location: 'all',
    status: 'all',
  })

  // Estados para la edición
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editFormData, setEditFormData] = useState<Invoice | null>(null)

  // Estado para la eliminación
  const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null)

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    setDb(getDb())
  }

  const handleOpenEdit = (invoice: Invoice) => {
    setEditFormData({ ...invoice })
    setIsEditDialogOpen(true)
  }

  const handleFileUploadEdit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    
    // Simulamos la subida a Google Drive
    setTimeout(() => {
      const simulatedDriveUrl = `https://drive.google.com/file/d/simulated-${Math.random().toString(36).substring(7)}/view`
      
      setEditFormData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          driveUrl: simulatedDriveUrl
        }
      })

      toast({
        title: "Documento actualizado",
        description: "El nuevo archivo se ha cargado en Google Drive."
      })
      setIsUploading(false)
    }, 1500)
  }

  const handleSaveEdit = () => {
    if (editFormData) {
      updateInvoice(editFormData)
      toast({ title: "Factura actualizada", description: "Los cambios se han guardado correctamente." })
      setIsEditDialogOpen(false)
      refreshData()
    }
  }

  const confirmDelete = () => {
    if (invoiceToDelete) {
      deleteInvoice(invoiceToDelete)
      toast({ title: "Factura eliminada" })
      setInvoiceToDelete(null)
      refreshData()
    }
  }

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      currencyDisplay: 'symbol'
    }).format(amount);
  };

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-card">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold text-primary">Listado de Facturas</h1>
        </div>
        <div className="flex gap-2">
          <Button asChild className="bg-accent hover:bg-accent/90">
            <Link href="/invoices/new">
              <Plus className="mr-2 h-4 w-4" /> Nueva Factura
            </Link>
          </Button>
        </div>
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
                <TableHead>Documento</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv: Invoice) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.invoiceNumber}</TableCell>
                    <TableCell>{new Date(inv.date).toLocaleDateString()}</TableCell>
                    <TableCell>{db.suppliers.find((s: any) => s.id === inv.supplierId)?.name}</TableCell>
                    <TableCell>{db.customers.find((c: any) => c.id === inv.customerId)?.name || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{inv.location}</Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(inv.amount)}</TableCell>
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
                      {inv.driveUrl ? (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          asChild 
                          className="text-primary hover:text-primary/80 h-8 px-2 flex items-center gap-1"
                        >
                          <a href={inv.driveUrl} target="_blank" rel="noopener noreferrer">
                            <FileSearch className="h-4 w-4" />
                            <span>Ver Archivo</span>
                          </a>
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-xs italic">Sin archivo</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(inv)} title="Editar">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => setInvoiceToDelete(inv.id)}
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10 text-muted-foreground">
                    No se encontraron facturas con los filtros seleccionados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Editar Factura</DialogTitle>
            <DialogDescription>Modifica los detalles de la factura seleccionada.</DialogDescription>
          </DialogHeader>
          {editFormData && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="inv-num" className="text-right">Nº Factura</Label>
                <Input 
                  id="inv-num" 
                  value={editFormData.invoiceNumber} 
                  onChange={(e) => setEditFormData({...editFormData, invoiceNumber: e.target.value})}
                  className="col-span-3" 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="inv-date" className="text-right">Fecha</Label>
                <Input 
                  id="inv-date" 
                  type="date"
                  value={editFormData.date} 
                  onChange={(e) => setEditFormData({...editFormData, date: e.target.value})}
                  className="col-span-3" 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="inv-amount" className="text-right">Importe ($)</Label>
                <Input 
                  id="inv-amount" 
                  type="number"
                  step="0.01"
                  value={editFormData.amount} 
                  onChange={(e) => setEditFormData({...editFormData, amount: parseFloat(e.target.value) || 0})}
                  className="col-span-3" 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Estado</Label>
                <div className="col-span-3">
                  <Select 
                    value={editFormData.status} 
                    onValueChange={(v: any) => setEditFormData({...editFormData, status: v})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                      <SelectItem value="Pagado">Pagado</SelectItem>
                      <SelectItem value="Vencido">Vencido</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Local</Label>
                <div className="col-span-3">
                  <Select 
                    value={editFormData.location} 
                    onValueChange={(v: any) => setEditFormData({...editFormData, location: v})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Local A">Local A</SelectItem>
                      <SelectItem value="Local B">Local B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label className="text-right pt-2">Factura (PDF/Imagen)</Label>
                <div className="col-span-3 space-y-2">
                  <div className="flex gap-2">
                    <Input 
                      value={editFormData.driveUrl} 
                      onChange={(e) => setEditFormData({...editFormData, driveUrl: e.target.value})}
                      placeholder="Enlace de Drive"
                      className="flex-1"
                    />
                    <Input 
                      type="file" 
                      id="edit-file-upload" 
                      className="hidden" 
                      onChange={handleFileUploadEdit}
                      disabled={isUploading}
                    />
                    <Button 
                      variant="outline" 
                      size="icon" 
                      asChild
                      className="shrink-0"
                    >
                      <label htmlFor="edit-file-upload" className="cursor-pointer">
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      </label>
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground italic">
                    Puedes pegar el enlace directamente o subir un nuevo archivo para generar uno automáticamente.
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSaveEdit} className="bg-primary">
              <Save className="mr-2 h-4 w-4" /> Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!invoiceToDelete} onOpenChange={(open) => !open && setInvoiceToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente la factura y no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar Factura
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarInset>
  )
}
