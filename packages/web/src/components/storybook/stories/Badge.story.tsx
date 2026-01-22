import { Badge } from '@/components/ui/badge'
import type { ComponentStory } from '../types'

function BadgeWrapper(props: {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'profit' | 'loss'
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Todas las variantes</h3>
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="profit">Profit</Badge>
          <Badge variant="loss">Loss</Badge>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Componente actual</h3>
        <Badge variant={props.variant}>
          {props.children || 'Badge'}
        </Badge>
      </div>
    </div>
  )
}

export const badgeStory: ComponentStory = {
  meta: {
    name: 'Badge',
    description: 'Badge con diferentes variantes',
    category: 'UI',
  },
  component: BadgeWrapper,
  defaultProps: {
    variant: 'default',
    children: 'Badge',
  },
  controls: {
    variant: {
      type: 'enum',
      label: 'Variante',
      options: ['default', 'secondary', 'destructive', 'outline', 'profit', 'loss'],
      defaultValue: 'default',
    },
    children: {
      type: 'string',
      label: 'Texto',
      defaultValue: 'Badge',
    },
  },
  stories: [
    { name: 'Default', props: { variant: 'default' } },
    { name: 'Secondary', props: { variant: 'secondary' } },
    { name: 'Destructive', props: { variant: 'destructive' } },
    { name: 'Outline', props: { variant: 'outline' } },
    { name: 'Profit', props: { variant: 'profit' } },
    { name: 'Loss', props: { variant: 'loss' } },
  ],
}
