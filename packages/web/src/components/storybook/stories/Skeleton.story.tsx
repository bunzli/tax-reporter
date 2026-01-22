import { Skeleton } from '@/components/ui/skeleton'
import type { ComponentStory } from '../types'

function SkeletonWrapper(props: {
  className?: string
}) {
  return (
    <div className="space-y-4 w-full max-w-md">
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Componente actual</h3>
        <Skeleton className={props.className || 'h-4 w-full'} />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Ejemplos</h3>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[250px]" />
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Card con skeleton</h3>
        <div className="rounded-lg border p-4 space-y-2">
          <Skeleton className="h-4 w-[250px]" />
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    </div>
  )
}

export const skeletonStory: ComponentStory = {
  meta: {
    name: 'Skeleton',
    description: 'Skeleton loader para estados de carga',
    category: 'UI',
  },
  component: SkeletonWrapper,
  defaultProps: {
    className: 'h-4 w-full',
  },
  controls: {
    className: {
      type: 'string',
      label: 'Clases CSS',
      defaultValue: 'h-4 w-full',
    },
  },
  stories: [
    { name: 'Línea completa', props: { className: 'h-4 w-full' } },
    { name: 'Línea corta', props: { className: 'h-4 w-[250px]' } },
    { name: 'Círculo', props: { className: 'h-12 w-12 rounded-full' } },
    { name: 'Rectángulo', props: { className: 'h-20 w-full' } },
  ],
}
