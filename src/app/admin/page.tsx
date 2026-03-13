
"use client"

import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { getDb, User, addPaymentMethod, deletePaymentMethod, updateIntegrations } from "@/lib/db"
import { Shield, UserPlus, Lock, Database, Trash2, CreditCard, Plus, Cloud, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AdminPage() {
  const { toast } = useToast()
  const [db, setDb] = useState<any>(null)
  const [newMethod, setNewMethod] = useState('')

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    setDb(getDb())
  }

  const handleAddMethod = () => {
    if (!newMethod.trim()) return
    addPaymentMethod(newMethod.trim())
    setNewMethod('')
    refreshData()
    toast({ title: "Forma de pago añadida" })
  }

  const handleDeleteMethod = (method: string) => {
    deletePaymentMethod(method)
    refreshData()
    toast({ title: "Forma de pago eliminada" })
  }

  const handleConnectDrive = () => {
    // Simulación de OAuth flow
    updateIntegrations({ connected: !db.integrations.googleDrive.connected })
    refreshData()
    toast({ 
      title: db.integrations.googleDrive.connected ? "Google Drive desconectado" : "Google Drive conectado",
      description: db.integrations.googleDrive.connected ? "" : "Ahora puedes subir archivos reales a tu cuenta."
    })
  }

  if (!db) return null

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b bg-card">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold text-primary">Panel de Administración</h1>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <UserPlus className="mr-2 h-4 w-4" /> Nuevo Usuario
        </Button>
      </header>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-accent/50 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5 text-accent" />
                Integración con Google Cloud
              </CardTitle>
              <CardDescription>
                Conecta tu cuenta para subir facturas directamente a Google Drive.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Cloud className="h-4 w-4" />
                <AlertTitle>¿Cómo configurar la subida real?</AlertTitle>
                <AlertDescription className="text-xs">
                  Para que la subida no sea una simulación, debes habilitar la <strong>Google Drive API</strong> en Google Cloud Console e insertar tu Client ID de OAuth 2.0.
                </AlertDescription>
              </Alert>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-background">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${db.integrations.googleDrive.connected ? 'bg-emerald-100 text-emerald-600' : 'bg-muted text-muted-foreground'}`}>
                    <Cloud className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Google Drive API</p>
                    <p className="text-xs text-muted-foreground">
                      {db.integrations.googleDrive.connected ? 'Conectado como: admin@empresa.com' : 'Sin conectar'}
                    </p>
                  </div>
                </div>
                <Button 
                  variant={db.integrations.googleDrive.connected ? "outline" : "default"} 
                  onClick={handleConnectDrive}
                >
                  {db.integrations.googleDrive.connected ? "Desconectar" : "Conectar Cuenta"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Gestión de Formas de Pago
              </CardTitle>
              <CardDescription>
                Define los métodos de pago disponibles para los proveedores.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <input 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Nueva forma de pago (ej: Bizum)" 
                  value={newMethod}
                  onChange={(e) => setNewMethod(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddMethod()}
                />
                <Button onClick={handleAddMethod}>
                  <Plus className="h-4 w-4 mr-2" /> Añadir
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {db.paymentMethods?.map((m: string) => (
                  <Badge key={m} variant="secondary" className="pl-3 pr-1 py-1 flex items-center gap-2 text-sm">
                    {m}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 rounded-full hover:bg-destructive hover:text-white"
                      onClick={() => handleDeleteMethod(m)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Gestión de Usuarios y Accesos
              </CardTitle>
              <CardDescription>
                Controla quién tiene acceso a la plataforma y sus niveles de permiso.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {db.users.map((u: User) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'Admin' ? 'default' : 'secondary'}>
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Switch checked={true} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-accent" />
                Permisos Globales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Subida masiva de facturas</p>
                  <p className="text-sm text-muted-foreground">Permitir a usuarios estándar subir documentos por lotes.</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Edición de facturas pagadas</p>
                  <p className="text-sm text-muted-foreground">Restringir cambios una vez el estado es "Pagado".</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-amber-500" />
                Mantenimiento BD
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start">
                Exportar BaseDeDatos.json
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Importar datos externos
              </Button>
              <Button variant="destructive" className="w-full justify-start">
                Borrar historial de pagos
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </SidebarInset>
  )
}
