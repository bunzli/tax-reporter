import type React from 'react'

export type ControlType = 'string' | 'number' | 'boolean' | 'enum' | 'date' | 'object' | 'array' | 'function'

export interface ControlConfig {
  type: ControlType
  label: string
  optional?: boolean
  min?: number
  max?: number
  step?: number
  options?: string[]
  defaultValue?: any
}

export interface StoryMeta {
  name: string
  description: string
  category: string
}

export interface StoryVariant {
  name: string
  props: Record<string, any>
}

export interface ComponentStory {
  meta: StoryMeta
  component: React.ComponentType<any>
  defaultProps: Record<string, any>
  controls: Record<string, ControlConfig>
  stories?: StoryVariant[]
}

export type ViewportPreset = 'mobile' | 'tablet' | 'desktop' | 'wide' | 'custom'

export interface ViewportSize {
  width: number
  height: number
}

export const VIEWPORT_PRESETS: Record<ViewportPreset, ViewportSize> = {
  mobile: { width: 375, height: 667 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1024, height: 768 },
  wide: { width: 1920, height: 1080 },
  custom: { width: 1024, height: 768 },
}
