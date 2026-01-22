import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import type { ComponentStory } from '../types'

function ButtonWrapper(props: {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  disabled?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Variantes</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="default">Default</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
        </div>
      </div>
      
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Tamaños</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon">
            <Loader2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Estados</h3>
        <div className="flex flex-wrap gap-2">
          <Button disabled>Disabled</Button>
          <Button>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Componente actual</h3>
        <Button
          variant={props.variant}
          size={props.size}
          disabled={props.disabled}
        >
          {props.children || 'Button'}
        </Button>
      </div>
    </div>
  )
}

export const buttonStory: ComponentStory = {
  meta: {
    name: 'Button',
    description: 'Botón con diferentes variantes y tamaños',
    category: 'UI',
  },
  component: ButtonWrapper,
  defaultProps: {
    variant: 'default',
    size: 'default',
    disabled: false,
    children: 'Button',
  },
  controls: {
    variant: {
      type: 'enum',
      label: 'Variante',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
      defaultValue: 'default',
    },
    size: {
      type: 'enum',
      label: 'Tamaño',
      options: ['default', 'sm', 'lg', 'icon'],
      defaultValue: 'default',
    },
    disabled: {
      type: 'boolean',
      label: 'Deshabilitado',
      defaultValue: false,
    },
    children: {
      type: 'string',
      label: 'Texto',
      defaultValue: 'Button',
    },
  },
  stories: [
    { name: 'Default', props: { variant: 'default' } },
    { name: 'Destructive', props: { variant: 'destructive' } },
    { name: 'Outline', props: { variant: 'outline' } },
    { name: 'Small', props: { size: 'sm' } },
    { name: 'Large', props: { size: 'lg' } },
    { name: 'Disabled', props: { disabled: true } },
  ],
}
