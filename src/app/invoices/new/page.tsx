"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { extractInvoiceData } from "@/ai/flows/extract-invoice-data-flow"
import { getDb, addInvoice, Supplier, Customer } from "@/lib/db"
import { Sparkles, Loader2, Save, ArrowLeft, Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

export default function NewInvoicePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [db, setDb] = useState<any>(null)
  const [loadingAi, setLoadingAi] = useState(false)
  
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

    setLoadingAi(true)
    try {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64String = reader.result as string
        const aiResult = await extractInvoiceData({ invoiceDataUri: base64String })
        
        // Try to match supplier
        const matchedSupplier = db.suppliers.find((s: Supplier) => 
          s.name.toLowerCase().includes(aiResult.supplierName.toLowerCase()) ||
          aiResult.supplierName.toLowerCase().includes(s.name.toLowerCase())
        )

        setFormData(prev => ({
          ...prev,
          invoiceNumber: aiResult.invoiceNumber,
          date: aiResult.invoiceDate,
          amount: aiResult.totalAmount,
          supplierId: matchedSupplier?.id || prev.supplierId
        }))

        toast({
          title: "Extracción completada",
          description: "La IA ha procesado el documento correctamente."
        })
        setLoadingAi(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error de IA",
        description: "No se pudo procesar la factura automáticamente."
      })
      setLoadingAi(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.supplierId) {
      toast({ variant: "destructive", title: "Error", description: "Debes seleccionar un proveedor." })
      return
    }
    
    addInvoice({
      ...formData,
      userId: db.users[0].id // Simulated active user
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
        <h1 className="text-xl font-semibold text-primary">Nueva Factura</h1>
      </header>

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Card className="border-accent/20 bg-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              Asistente IA de Extracción
            </CardTitle>
            <CardDescription>
              Sube una imagen o PDF de la factura para rellenar los campos automáticamente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Input 
                type="file" 
                accept="image/*,application/pdf" 
                className="hidden" 
                id="ai-upload"
                onChange={handleFileUpload}
                disabled={loadingAi}
              />
              <Label 
                htmlFor="ai-upload" 
                className="flex flex-1 items-center justify-center p-8 border-2 border-dashed border-accent/40 rounded-lg cursor-pointer hover:bg-accent/10 transition-colors"
              >
                {loadingAi ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 animate-spin text-accent" />
                    <span>Analizando documento con IA...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-8 w-8 text-accent" />
                    <span className="font-medium text-accent">Haz clic para subir documento</span>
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
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Número de Factura</Label>
                <Input 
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
                <Label>Importe Total (€)</Label>
                <Input 
                  type="number" 
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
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
                <Label>Enlace Google Drive (Documento)</Label>
                <Input 
                  placeholder="https://drive.google.com/..." 
                  value={formData.driveUrl}
                  onChange={(e) => setFormData({...formData, driveUrl: e.target.value})}
                />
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