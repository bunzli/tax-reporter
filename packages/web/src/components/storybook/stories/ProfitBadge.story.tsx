import { ProfitBadge } from '@/components/ProfitBadge'
import type { ComponentStory } from '../types'

export const profitBadgeStory: ComponentStory = {
  meta: {
    name: 'ProfitBadge',
    description: 'Badge para mostrar ganancias y pérdidas',
    category: 'Badges',
  },
  component: ProfitBadge,
  defaultProps: {
    value: 1500000,
    showIcon: true,
    size: 'md',
  },
  controls: {
    value: { type: 'number', label: 'Valor', min: -10000000, max: 10000000, step: 100000 },
    showIcon: { type: 'boolean', label: 'Mostrar ícono' },
    size: { type: 'enum', label: 'Tamaño', options: ['sm', 'md', 'lg'] },
  },
  stories: [
    { name: 'Ganancia', props: { value: 2500000, showIcon: true } },
    { name: 'Pérdida', props: { value: -1200000, showIcon: true } },
    { name: 'Neutral', props: { value: 0, showIcon: true } },
    { name: 'Sin ícono', props: { value: 1500000, showIcon: false } },
    { name: 'Pequeño', props: { value: 1500000, size: 'sm' } },
    { name: 'Grande', props: { value: 1500000, size: 'lg' } },
  ],
}
