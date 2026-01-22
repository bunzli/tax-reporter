import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { ComponentStory } from '../types'

function CardWrapper(props: {
  showHeader?: boolean
  showFooter?: boolean
  title?: string
  description?: string
  content?: string
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Ejemplo completo</h3>
        <Card className="w-full max-w-md">
          {props.showHeader && (
            <CardHeader>
              <CardTitle>{props.title || 'Card Title'}</CardTitle>
              {props.description && (
                <CardDescription>{props.description}</CardDescription>
              )}
            </CardHeader>
          )}
          <CardContent>
            <p>{props.content || 'Card content goes here. You can add any content you want.'}</p>
          </CardContent>
          {props.showFooter && (
            <CardFooter>
              <Button variant="outline">Action</Button>
            </CardFooter>
          )}
        </Card>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Solo contenido</h3>
        <Card>
          <CardContent className="pt-6">
            <p>Card sin header ni footer</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export const cardStory: ComponentStory = {
  meta: {
    name: 'Card',
    description: 'Card con header, content y footer opcionales',
    category: 'UI',
  },
  component: CardWrapper,
  defaultProps: {
    showHeader: true,
    showFooter: false,
    title: 'Card Title',
    description: 'Card description',
    content: 'Card content goes here. You can add any content you want.',
  },
  controls: {
    showHeader: {
      type: 'boolean',
      label: 'Mostrar header',
      defaultValue: true,
    },
    showFooter: {
      type: 'boolean',
      label: 'Mostrar footer',
      defaultValue: false,
    },
    title: {
      type: 'string',
      label: 'Título',
      defaultValue: 'Card Title',
    },
    description: {
      type: 'string',
      label: 'Descripción',
      optional: true,
      defaultValue: 'Card description',
    },
    content: {
      type: 'string',
      label: 'Contenido',
      defaultValue: 'Card content goes here.',
    },
  },
  stories: [
    { name: 'Completo', props: { showHeader: true, showFooter: true } },
    { name: 'Solo header', props: { showHeader: true, showFooter: false } },
    { name: 'Solo contenido', props: { showHeader: false, showFooter: false } },
  ],
}
