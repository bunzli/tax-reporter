import { SummaryCard } from '@/components/SummaryCard'
import type { ComponentStory } from '../types'

export const summaryCardStory: ComponentStory = {
  meta: {
    name: 'SummaryCard',
    description: 'Tarjeta de resumen con diferentes tipos y estados',
    category: 'Cards',
  },
  component: SummaryCard,
  defaultProps: {
    title: 'Total Ventas',
    value: 45000000,
    subtitle: '15 operaciones',
    type: 'sales',
    icon: 'receipt',
    method: undefined,
  },
  controls: {
    title: { type: 'string', label: 'Título' },
    value: { type: 'number', label: 'Valor', min: -100000000, max: 100000000, step: 1000000 },
    subtitle: { type: 'string', label: 'Subtítulo', optional: true },
    type: { type: 'enum', label: 'Tipo', options: ['neutral', 'profit', 'loss', 'sales'] },
    icon: { type: 'enum', label: 'Ícono', options: ['dollar', 'trending-up', 'trending-down', 'receipt'] },
    method: { type: 'enum', label: 'Método', options: ['FIFO', 'LIFO', 'CPP'], optional: true },
  },
  stories: [
    { name: 'Ventas', props: { type: 'sales', icon: 'receipt', value: 45000000, title: 'Total Ventas' } },
    { name: 'Utilidad', props: { type: 'profit', icon: 'trending-up', value: 7000000, title: 'Utilidad' } },
    { name: 'Pérdida', props: { type: 'loss', icon: 'trending-down', value: -1500000, title: 'Pérdida' } },
    { name: 'Neutral', props: { type: 'neutral', icon: 'dollar', value: 38000000, title: 'Costo Total' } },
  ],
}
