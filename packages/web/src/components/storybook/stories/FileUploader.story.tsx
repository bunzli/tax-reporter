import { useState } from 'react'
import { FileUploader } from '@/components/FileUploader'

function FileUploaderWrapper(props: {
  onFileSelect: (file: File) => void
  isLoading?: boolean
  error?: string | null
  success?: boolean
}) {
  return <FileUploader {...props} />
}

export const fileUploaderStory = {
  meta: {
    name: 'FileUploader',
    description: 'Componente para subir archivos Excel',
    category: 'Inputs',
  },
  component: FileUploaderWrapper,
  defaultProps: {
    onFileSelect: () => {},
    isLoading: false,
    error: null,
    success: false,
  },
  controls: {
    isLoading: { type: 'boolean', label: 'Cargando' },
    success: { type: 'boolean', label: 'Éxito' },
    error: { type: 'string', label: 'Error', optional: true },
  },
  stories: [
    { name: 'Idle', props: { isLoading: false, success: false, error: null } },
    { name: 'Cargando', props: { isLoading: true, success: false, error: null } },
    { name: 'Éxito', props: { isLoading: false, success: true, error: null } },
    { name: 'Error', props: { isLoading: false, success: false, error: 'Error al procesar el archivo' } },
  ],
}
