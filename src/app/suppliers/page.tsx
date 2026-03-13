
"use client"

import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { getDb, Supplier, addSupplier, updateSupplier, deleteSupplier } from "@/lib/db"
import { Plus, Edit, Truck, CreditCard, Percent, Save, Trash2, Phone, Hash, AtSign, Wallet } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function SuppliersPage() {
  const { toast } = useToast()
  const [db, setDb] = useState<any>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [supplierToDelete, setSupplierToDelete] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    phones: [''],
    paymentTerms: '',
    paymentMethod: '',
    discount: 0,
    bankDetails: '',
    alias: '',
    cbu: ''
  })

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    const data = getDb()
    setDb(data)
  }

  const handleOpenDialog = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier)
      setFormData({
        name: supplier.name,
        contact: supplier.contact,
        phones: supplier.phones && supplier.phones.length > 0 ? [...supplier.phones] : [''],
        paymentTerms: supplier.paymentTerms,
        paymentMethod: supplier.paymentMethod || '',
        discount: supplier.discount,
        bankDetails: supplier.bankDetails,
        alias: supplier.alias || '',
        cbu: supplier.cbu || ''
      })
    } else {
      setEditingSupplier(null)
      setFormData({
        name: '',
        contact: '',
        phones: [''],
        paymentTerms: '',
        paymentMethod: '',
        discount: 0,
        bankDetails: '',
        alias: '',
        cbu: ''
      })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name) {
      toast({ variant: "destructive", title: "Error", description: "El nombre es obligatorio." })
      return
    }

    if (formData.cbu && formData.cbu.length !== 22) {
      toast({ variant: "destructive", title: "Error CBU", description: "El CBU debe contener exactamente 22 dígitos." })
      return
    }

    const cleanedPhones = formData.phones.filter(p => p.trim() !== '')

    if (editingSupplier) {
      updateSupplier({ ...formData, phones: cleanedPhones, id: editingSupplier.id })
      toast({ title: "Proveedor actualizado", description: "Los cambios han sido guardados." })
    } else {
      addSupplier({ ...formData, phones: cleanedPhones })
      toast({ title: "Proveedor creado", description: "El nuevo proveedor ha sido registrado." })
    }

    setIsDialogOpen(false)
    refreshData()
  }

  const confirmDelete = () => {
    if (supplierToDelete) {
      deleteSupplier(supplierToDelete)
      refreshData()
      setSupplierToDelete(null)
      toast({ title: "Proveedor eliminado", description: "El registro ha sido borrado correctamente." })
    }
  }

  const addPhoneField = () => {
    setFormData({ ...formData, phones: [...formData.phones, ''] })
  }

  const updatePhoneField = (index: number, value: string) => {
    const newPhones = [...formData.phones]
    newPhones[index] = value
    setFormData({ ...formData, phones: newPhones })
  }

  const removePhoneField = (index: number) => {
    if (formData.phones.length > 1) {
      const newPhones = formData.phones.filter((_, i) => i !== index)
      setFormData({ ...formData, phones: newPhones })
    } else {
      setFormData({ ...formData, phones: [''] })
    }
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
                <Wallet className="h-4 w-4 text-emerald-500" />
                Formas de Pago
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{db.paymentMethods?.length || 0} registradas</div>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Contacto / Teléfonos</TableHead>
                <TableHead>Finanzas (Alias / CBU)</TableHead>
                <TableHead>Forma de Pago / Plazos</TableHead>
                <TableHead>Descuento</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {db.suppliers.map((s: Supplier) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm">{s.contact}</span>
                      <div className="flex flex-wrap gap-1">
                        {s.phones?.map((p, i) => (
                          <Badge key={i} variant="secondary" className="text-[10px] h-5">
                            <Phone className="h-3 w-3 mr-1" /> {p}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-xs">
                      {s.alias && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <AtSign className="h-3 w-3" /> {s.alias}
                        </div>
                      )}
                      {s.cbu && (
                        <div className="flex items-center gap-1 font-mono">
                          <Hash className="h-3 w-3" /> {s.cbu}
                        </div>
                      )}
                      <span className="text-muted-foreground italic">{s.bankDetails}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant="outline" className="w-fit border-emerald-200 text-emerald-700 bg-emerald-50">
                        {s.paymentMethod || 'No definida'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{s.paymentTerms}</span>
                    </div>
                  </TableCell>
                  <TableCell>{s.discount}%</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(s)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => setSupplierToDelete(s.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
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
              <Label htmlFor="contact" className="text-right">Email Contacto</Label>
              <Input 
                id="contact" 
                value={formData.contact}
                onChange={(e) => setFormData({...formData, contact: e.target.value})}
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label className="text-right pt-2">Teléfonos</Label>
              <div className="col-span-3 space-y-2">
                {formData.phones.map((phone, index) => (
                  <div key={index} className="flex gap-2">
                    <Input 
                      value={phone}
                      onChange={(e) => updatePhoneField(index, e.target.value)}
                      placeholder="Ej: 600123456"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      type="button"
                      onClick={() => removePhoneField(index)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button 
                  variant="outline" 
                  size="sm" 
                  type="button"
                  onClick={addPhoneField}
                  className="w-full border-dashed"
                >
                  <Plus className="h-3 w-3 mr-2" /> Añadir otro teléfono
                </Button>
              </div>
            </div>
            
            <div className="border-t pt-4 mt-2">
              <h4 className="text-sm font-semibold mb-4 text-primary">Datos Bancarios</h4>
              <div className="space-y-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="bank" className="text-right">Banco</Label>
                  <Input 
                    id="bank" 
                    placeholder="Ej: Banco BBVA"
                    value={formData.bankDetails}
                    onChange={(e) => setFormData({...formData, bankDetails: e.target.value})}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="alias" className="text-right">Alias</Label>
                  <Input 
                    id="alias" 
                    placeholder="Ej: MI.ALIAS.BANCO"
                    value={formData.alias}
                    onChange={(e) => setFormData({...formData, alias: e.target.value})}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="cbu" className="text-right">CBU (22 d.)</Label>
                  <Input 
                    id="cbu" 
                    maxLength={22}
                    placeholder="22 dígitos numéricos"
                    value={formData.cbu}
                    onChange={(e) => setFormData({...formData, cbu: e.target.value.replace(/\D/g, '')})}
                    className="col-span-3 font-mono" 
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4 mt-2">
              <h4 className="text-sm font-semibold mb-4 text-primary">Condiciones Comerciales</h4>
              <div className="grid grid-cols-4 items-center gap-4 mb-4">
                <Label htmlFor="method" className="text-right">Forma de Pago</Label>
                <div className="col-span-3">
                  <Select value={formData.paymentMethod} onValueChange={(v) => setFormData({...formData, paymentMethod: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar forma de pago" />
                    </SelectTrigger>
                    <SelectContent>
                      {db.paymentMethods?.map((m: string) => (
                        <SelectItem key={m} value={m}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4 mb-4">
                <Label htmlFor="terms" className="text-right">Plazos</Label>
                <Input 
                  id="terms" 
                  placeholder="Ej: 30 días"
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                  className="col-span-3" 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="discount" className="text-right">Desc. (%)</Label>
                <Input 
                  id="discount" 
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData({...formData, discount: parseFloat(e.target.value) || 0})}
                  className="col-span-3" 
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} className="bg-primary">
              <Save className="mr-2 h-4 w-4" /> Guardar Proveedor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!supplierToDelete} onOpenChange={(open) => !open && setSupplierToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente al proveedor y no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar Proveedor
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarInset>
  )
}
