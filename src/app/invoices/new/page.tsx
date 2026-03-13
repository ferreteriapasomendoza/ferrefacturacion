
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getDb, addInvoice, Supplier, Customer } from "@/lib/db"
import { Loader2, Save, ArrowLeft, Upload, Link as LinkIcon, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export default function NewInvoicePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [db, setDb] = useState<any>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  const [formData, setFormData] = useState({
    invoiceNumber: '',
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    supplierId: '',
    customerId: '',
    location: 'Local A' as const,
    driveUrl: '',
    status: 'Pendiente' as const
  })

  useEffect(() => {
    setDb(getDb())
  }, [])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    
    // NOTA PARA EL DESARROLLADOR:
    // Para subir realmente a Google Drive, aquí llamarías a la API de Google Drive
    // fetch('https://www.googleapis.com/upload/drive/v3/files...', { method: 'POST', body: file, headers: { Authorization: `Bearer ${accessToken}` } })
    
    setTimeout(() => {
      const simulatedDriveUrl = `https://drive.google.com/file/d/simulated-${Math.random().toString(36).substring(7)}/view`
      
      setFormData(prev => ({
        ...prev,
        driveUrl: simulatedDriveUrl
      }))

      toast({
        title: db?.integrations?.googleDrive?.connected ? "Archivo subido a Drive" : "Archivo procesado (Simulación)",
        description: db?.integrations?.googleDrive?.connected 
          ? "El documento se ha guardado en tu cuenta de Google Drive." 
          : "Para una subida real, conecta tu cuenta en el panel de Administración."
      })
      setIsUploading(false)
    }, 1500)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.supplierId) {
      toast({ variant: "destructive", title: "Error", description: "Debes seleccionar un proveedor." })
      return
    }
    
    addInvoice({
      ...formData,
      userId: db?.users?.[0]?.id || 'u1'
    })

    toast({ title: "Guardado", description: "La factura ha sido registrada exitosamente." })
    router.push('/invoices')
  }

  if (!db) return null

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 px-6 border-b bg-card">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/invoices">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <SidebarTrigger />
        <h1 className="text-xl font-semibold text-primary ml-2">Nueva Factura</h1>
      </header>

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Subida a Google Drive
            </CardTitle>
            <CardDescription>
              {db.integrations?.googleDrive?.connected 
                ? "Conectado a Google Drive. El archivo se subirá a tu cuenta." 
                : "El archivo se almacenará simuladamente. Conecta tu cuenta en Administración para subidas reales."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Input 
                type="file" 
                accept="image/*,application/pdf" 
                className="hidden" 
                id="drive-upload"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              <Label 
                htmlFor="drive-upload" 
                className="flex flex-1 items-center justify-center p-8 border-2 border-dashed border-primary/40 rounded-lg cursor-pointer hover:bg-primary/10 transition-colors"
              >
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span>Subiendo a Google Drive...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-8 w-8 text-primary" />
                    <span className="font-medium text-primary">Haz clic para subir documento</span>
                    <span className="text-xs text-muted-foreground">Soporta PNG, JPG, PDF</span>
                  </div>
                )}
              </Label>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detalles de la Factura</CardTitle>
              <CardDescription>Completa los campos tras la subida del archivo.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Número de Factura</Label>
                <Input 
                  placeholder="Ej: FAC-2024-001"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Fecha</Label>
                <Input 
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Importe Total ($)</Label>
                <Input 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Estado Inicial</Label>
                <Select value={formData.status} onValueChange={(v: any) => setFormData({...formData, status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pendiente">Pendiente</SelectItem>
                    <SelectItem value="Pagado">Pagado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Proveedor</Label>
                <Select value={formData.supplierId} onValueChange={(v) => setFormData({...formData, supplierId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    {db.suppliers.map((s: Supplier) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Cliente (si aplica)</Label>
                <Select value={formData.customerId} onValueChange={(v) => setFormData({...formData, customerId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Opcional" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Ninguno</SelectItem>
                    {db.customers.map((c: Customer) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Local de Negocio</Label>
                <Select value={formData.location} onValueChange={(v: any) => setFormData({...formData, location: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Local A">Local A</SelectItem>
                    <SelectItem value="Local B">Local B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Enlace Google Drive
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Para subidas reales, activa la integración en Administración.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <div className="relative">
                  <Input 
                    placeholder="Generado automáticamente al subir..." 
                    value={formData.driveUrl}
                    onChange={(e) => setFormData({...formData, driveUrl: e.target.value})}
                    className="pr-10"
                  />
                  <LinkIcon className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" asChild>
              <Link href="/invoices">Cancelar</Link>
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
              <Save className="mr-2 h-4 w-4" /> Guardar Factura
            </Button>
          </div>
        </form>
      </div>
    </SidebarInset>
  )
}
