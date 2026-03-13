"use client"

import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { getDb, Supplier, addSupplier, updateSupplier } from "@/lib/db"
import { Plus, Edit, Truck, CreditCard, Percent, Save } from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export default function SuppliersPage() {
  const { toast } = useToast()
  const [db, setDb] = useState<any>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    paymentTerms: '',
    discount: 0,
    bankDetails: ''
  })

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    setDb(getDb())
  }

  const handleOpenDialog = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier)
      setFormData({
        name: supplier.name,
        contact: supplier.contact,
        paymentTerms: supplier.paymentTerms,
        discount: supplier.discount,
        bankDetails: supplier.bankDetails
      })
    } else {
      setEditingSupplier(null)
      setFormData({
        name: '',
        contact: '',
        paymentTerms: '',
        discount: 0,
        bankDetails: ''
      })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name) {
      toast({ variant: "destructive", title: "Error", description: "El nombre es obligatorio." })
      return
    }

    if (editingSupplier) {
      updateSupplier({ ...formData, id: editingSupplier.id })
      toast({ title: "Proveedor actualizado", description: "Los cambios han sido guardados." })
    } else {
      addSupplier(formData)
      toast({ title: "Proveedor creado", description: "El nuevo proveedor ha sido registrado." })
    }

    setIsDialogOpen(false)
    refreshData()
  }

  if (!db) return null

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-card">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold text-primary">Gestión de Proveedores</h1>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Nuevo Proveedor
        </Button>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Proveedores Activos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{db.suppliers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Percent className="h-4 w-4 text-accent" />
                Descuento Promedio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {db.suppliers.length > 0 
                  ? (db.suppliers.reduce((acc: any, s: any) => acc + s.discount, 0) / db.suppliers.length).toFixed(1)
                  : 0}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-500" />
                Plazos de Pago
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Varios</div>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Condiciones</TableHead>
                <TableHead>Descuento</TableHead>
                <TableHead>Datos Bancarios</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {db.suppliers.map((s: Supplier) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{s.contact}</TableCell>
                  <TableCell>{s.paymentTerms}</TableCell>
                  <TableCell>{s.discount}%</TableCell>
                  <TableCell className="font-mono text-xs">{s.bankDetails}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(s)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingSupplier ? 'Editar Proveedor' : 'Nuevo Proveedor'}</DialogTitle>
            <DialogDescription>
              Completa la información del proveedor a continuación.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Nombre</Label>
              <Input 
                id="name" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contact" className="text-right">Contacto</Label>
              <Input 
                id="contact" 
                value={formData.contact}
                onChange={(e) => setFormData({...formData, contact: e.target.value})}
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="terms" className="text-right">Condiciones</Label>
              <Input 
                id="terms" 
                placeholder="Ej: 30 días"
                value={formData.paymentTerms}
                onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="discount" className="text-right">Descuento (%)</Label>
              <Input 
                id="discount" 
                type="number"
                value={formData.discount}
                onChange={(e) => setFormData({...formData, discount: parseFloat(e.target.value) || 0})}
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="bank" className="text-right">Banco</Label>
              <Input 
                id="bank" 
                value={formData.bankDetails}
                onChange={(e) => setFormData({...formData, bankDetails: e.target.value})}
                className="col-span-3" 
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} className="bg-primary">
              <Save className="mr-2 h-4 w-4" /> Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarInset>
  )
}
