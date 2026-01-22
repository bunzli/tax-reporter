import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileUploader } from '@/components/FileUploader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useSessionStore } from '@/stores/session-store'
import { useToast } from '@/hooks/use-toast'
import { ArrowRight, History, Sparkles } from 'lucide-react'

export function UploadPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { 
    sessionId, 
    setSessionId, 
    uploadExcel, 
    loadSession,
    isLoading, 
    error,
    session,
    clearError 
  } = useSessionStore()

  const [inputSessionId, setInputSessionId] = useState(sessionId || '')
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [mode, setMode] = useState<'new' | 'existing'>('new')

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      })
      clearError()
    }
  }, [error, toast, clearError])

  const handleSessionIdChange = (value: string) => {
    setInputSessionId(value)
    setSessionId(value)
  }

  const handleFileSelect = async (file: File) => {
    if (!inputSessionId.trim()) {
      toast({
        title: 'ID requerido',
        description: 'Por favor ingresa un ID de sesión antes de cargar el archivo',
        variant: 'destructive',
      })
      return
    }

    try {
      setUploadSuccess(false)
      await uploadExcel(file)
      setUploadSuccess(true)
      toast({
        title: '¡Éxito!',
        description: 'El archivo fue procesado correctamente',
        variant: 'success',
      })
    } catch {
      setUploadSuccess(false)
    }
  }

  const handleLoadExisting = async () => {
    if (!inputSessionId.trim()) {
      toast({
        title: 'ID requerido',
        description: 'Por favor ingresa un ID de sesión',
        variant: 'destructive',
      })
      return
    }

    try {
      await loadSession(inputSessionId)
      if (session) {
        toast({
          title: 'Sesión cargada',
          description: `Se encontraron ${session.operations.length} operaciones`,
          variant: 'success',
        })
      }
    } catch {
      toast({
        title: 'Error',
        description: 'No se pudo cargar la sesión',
        variant: 'destructive',
      })
    }
  }

  const goToSales = () => {
    navigate('/sales')
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Buda Tax Reporter
        </h1>
        <p className="text-muted-foreground text-lg">
          Calcula tus ganancias y costos de criptomonedas para impuestos
        </p>
      </div>

      {/* Session ID Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Identificador de Sesión
          </CardTitle>
          <CardDescription>
            Usa un ID único para guardar y recuperar tus datos más tarde
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="session-id">ID de Sesión</Label>
            <Input
              id="session-id"
              placeholder="ej: mi-declaracion-2024"
              value={inputSessionId}
              onChange={(e) => handleSessionIdChange(e.target.value)}
              className="font-mono"
            />
          </div>

          {/* Mode selector */}
          <div className="flex gap-2">
            <Button
              variant={mode === 'new' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('new')}
            >
              Nueva sesión
            </Button>
            <Button
              variant={mode === 'existing' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('existing')}
            >
              <History className="h-4 w-4 mr-1" />
              Cargar existente
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upload or Load */}
      {mode === 'new' ? (
        <Card>
          <CardHeader>
            <CardTitle>Cargar Excel de Buda</CardTitle>
            <CardDescription>
              Sube el archivo exportado desde Buda con tus operaciones de compra, venta y abonos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploader
              onFileSelect={handleFileSelect}
              isLoading={isLoading}
              error={error}
              success={uploadSuccess}
            />

            {/* Expected format info */}
            <div className="mt-6 p-4 rounded-lg bg-muted/50 text-sm">
              <p className="font-medium mb-2">Formato esperado del Excel:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Columna de <strong>Fecha</strong></li>
                <li>Columna de <strong>Tipo</strong> (Compra, Venta, Abono)</li>
                <li>Columna de <strong>Criptomoneda</strong> (BTC, ETH, etc.)</li>
                <li>Columna de <strong>Cantidad</strong></li>
                <li>Columna de <strong>Precio Unitario</strong></li>
                <li>Columna de <strong>Monto Total</strong> (opcional)</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Cargar Sesión Existente</CardTitle>
            <CardDescription>
              Recupera una sesión guardada anteriormente usando su ID
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleLoadExisting}
              disabled={!inputSessionId.trim() || isLoading}
              className="w-full"
            >
              {isLoading ? 'Cargando...' : 'Cargar Sesión'}
            </Button>

            {session && (
              <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <p className="text-green-700 dark:text-green-300 font-medium">
                  ¡Sesión cargada exitosamente!
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                  {session.operations.length} operaciones encontradas
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Continue button */}
      {(uploadSuccess || session) && (
        <div className="flex justify-center">
          <Button size="lg" onClick={goToSales} className="group">
            Ver mis operaciones
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      )}
    </div>
  )
}
