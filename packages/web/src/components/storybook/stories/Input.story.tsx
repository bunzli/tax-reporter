import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ComponentStory } from '../types'

function InputWrapper(props: {
  type?: string
  placeholder?: string
  value?: string
  disabled?: boolean
  required?: boolean
}) {
  return (
    <div className="space-y-4 w-full max-w-md">
      <div className="space-y-2">
        <Label htmlFor="input-demo">
          {props.required && <span className="text-destructive">*</span>}
          Input Label
        </Label>
        <Input
          id="input-demo"
          type={props.type || 'text'}
          placeholder={props.placeholder || 'Placeholder...'}
          value={props.value}
          disabled={props.disabled}
          required={props.required}
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Tipos de input</h3>
        <div className="space-y-2">
          <Input type="text" placeholder="Texto" />
          <Input type="email" placeholder="Email" />
          <Input type="password" placeholder="Contraseña" />
          <Input type="number" placeholder="Número" />
          <Input type="date" />
          <Input disabled placeholder="Deshabilitado" />
        </div>
      </div>
    </div>
  )
}

export const inputStory: ComponentStory = {
  meta: {
    name: 'Input',
    description: 'Input de texto con diferentes tipos y estados',
    category: 'UI',
  },
  component: InputWrapper,
  defaultProps: {
    type: 'text',
    placeholder: 'Placeholder...',
    value: '',
    disabled: false,
    required: false,
  },
  controls: {
    type: {
      type: 'enum',
      label: 'Tipo',
      options: ['text', 'email', 'password', 'number', 'date', 'tel', 'url'],
      defaultValue: 'text',
    },
    placeholder: {
      type: 'string',
      label: 'Placeholder',
      defaultValue: 'Placeholder...',
    },
    value: {
      type: 'string',
      label: 'Valor',
      optional: true,
      defaultValue: '',
    },
    disabled: {
      type: 'boolean',
      label: 'Deshabilitado',
      defaultValue: false,
    },
    required: {
      type: 'boolean',
      label: 'Requerido',
      defaultValue: false,
    },
  },
  stories: [
    { name: 'Texto', props: { type: 'text' } },
    { name: 'Email', props: { type: 'email', placeholder: 'email@ejemplo.com' } },
    { name: 'Password', props: { type: 'password' } },
    { name: 'Número', props: { type: 'number' } },
    { name: 'Deshabilitado', props: { disabled: true } },
    { name: 'Requerido', props: { required: true } },
  ],
}
