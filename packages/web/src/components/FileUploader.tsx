import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploaderProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
  error?: string | null
  success?: boolean
  className?: string
}

export function FileUploader({ 
  onFileSelect, 
  isLoading = false, 
  error = null,
  success = false,
  className 
}: FileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      setSelectedFile(file)
      onFileSelect(file)
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    multiple: false,
    disabled: isLoading,
  })

  return (
    <div
      {...getRootProps()}
      className={cn(
        'relative group cursor-pointer rounded-2xl border-2 border-dashed p-8 transition-all duration-300',
        isDragActive 
          ? 'border-primary bg-primary/5 scale-[1.02]' 
          : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30',
        isLoading && 'pointer-events-none opacity-70',
        error && 'border-destructive/50 bg-destructive/5',
        success && 'border-green-500/50 bg-green-500/5',
        className
      )}
    >
      <input {...getInputProps()} />
      
      <div className="flex flex-col items-center justify-center text-center">
        {/* Icon */}
        <div className={cn(
          'mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all',
          isDragActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground',
          error && 'bg-destructive/20 text-destructive',
          success && 'bg-green-500/20 text-green-500'
        )}>
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : success ? (
            <CheckCircle2 className="h-8 w-8" />
          ) : error ? (
            <AlertCircle className="h-8 w-8" />
          ) : selectedFile ? (
            <FileSpreadsheet className="h-8 w-8" />
          ) : (
            <Upload className="h-8 w-8" />
          )}
        </div>

        {/* Text */}
        {isLoading ? (
          <>
            <p className="text-lg font-medium">Procesando archivo...</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Esto puede tomar unos segundos
            </p>
          </>
        ) : success ? (
          <>
            <p className="text-lg font-medium text-green-600 dark:text-green-400">
              ¡Archivo procesado exitosamente!
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedFile?.name}
            </p>
          </>
        ) : error ? (
          <>
            <p className="text-lg font-medium text-destructive">
              Error al procesar
            </p>
            <p className="mt-1 text-sm text-destructive/80">
              {error}
            </p>
          </>
        ) : isDragActive ? (
          <>
            <p className="text-lg font-medium text-primary">
              Suelta el archivo aquí
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Archivos Excel (.xlsx, .xls)
            </p>
          </>
        ) : selectedFile ? (
          <>
            <p className="text-lg font-medium">{selectedFile.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Arrastra otro archivo o haz clic para cambiar
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-medium">
              Arrastra tu archivo Excel aquí
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              o haz clic para seleccionar
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Soporta archivos .xlsx y .xls
            </p>
          </>
        )}
      </div>

      {/* Decorative corners */}
      <div className="absolute left-4 top-4 h-4 w-4 border-l-2 border-t-2 border-current opacity-20 transition-opacity group-hover:opacity-40" />
      <div className="absolute right-4 top-4 h-4 w-4 border-r-2 border-t-2 border-current opacity-20 transition-opacity group-hover:opacity-40" />
      <div className="absolute bottom-4 left-4 h-4 w-4 border-b-2 border-l-2 border-current opacity-20 transition-opacity group-hover:opacity-40" />
      <div className="absolute bottom-4 right-4 h-4 w-4 border-b-2 border-r-2 border-current opacity-20 transition-opacity group-hover:opacity-40" />
    </div>
  )
}

// Demo component for isolated testing
FileUploader.Demo = function FileUploaderDemo() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  
  const handleFileSelect = () => {
    setStatus('loading')
    setTimeout(() => {
      setStatus(Math.random() > 0.3 ? 'success' : 'error')
    }, 2000)
  }

  return (
    <div className="p-8 max-w-lg mx-auto space-y-4">
      <FileUploader
        onFileSelect={handleFileSelect}
        isLoading={status === 'loading'}
        success={status === 'success'}
        error={status === 'error' ? 'Error al procesar el archivo' : null}
      />
      <button 
        onClick={() => setStatus('idle')}
        className="text-sm text-muted-foreground hover:underline"
      >
        Reset
      </button>
    </div>
  )
}
