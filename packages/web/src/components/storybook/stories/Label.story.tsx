import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import type { ComponentStory } from '../types'

function LabelWrapper(props: {
  text?: string
  required?: boolean
  disabled?: boolean
}) {
  return (
    <div className="space-y-4 w-full max-w-md">
      <div className="space-y-2">
        <Label htmlFor="label-demo" className={props.disabled ? 'opacity-50' : ''}>
          {props.required && <span className="text-destructive">*</span>}
          {props.text || 'Label'}
        </Label>
        <Input id="label-demo" disabled={props.disabled} />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Ejemplos</h3>
        <div className="space-y-2">
          <div>
            <Label htmlFor="example-1">Label normal</Label>
            <Input id="example-1" />
          </div>
          <div>
            <Label htmlFor="example-2">
              <span className="text-destructive">*</span> Label requerido
            </Label>
            <Input id="example-2" />
          </div>
          <div>
            <Label htmlFor="example-3" className="opacity-50">
              Label deshabilitado
            </Label>
            <Input id="example-3" disabled />
          </div>
        </div>
      </div>
    </div>
  )
}

export const labelStory: ComponentStory = {
  meta: {
    name: 'Label',
    description: 'Label para formularios',
    category: 'UI',
  },
  component: LabelWrapper,
  defaultProps: {
    text: 'Label',
    required: false,
    disabled: false,
  },
  controls: {
    text: {
      type: 'string',
      label: 'Texto',
      defaultValue: 'Label',
    },
    required: {
      type: 'boolean',
      label: 'Requerido',
      defaultValue: false,
    },
    disabled: {
      type: 'boolean',
      label: 'Deshabilitado',
      defaultValue: false,
    },
  },
  stories: [
    { name: 'Normal', props: { text: 'Label normal' } },
    { name: 'Requerido', props: { text: 'Label requerido', required: true } },
    { name: 'Deshabilitado', props: { text: 'Label deshabilitado', disabled: true } },
  ],
}
