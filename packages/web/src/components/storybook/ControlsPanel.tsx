import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Settings2, Copy, RotateCcw } from 'lucide-react'
import { ControlConfig, type ComponentStory } from './types'

interface ControlsPanelProps {
  story: ComponentStory
  props: Record<string, any>
  onPropsChange: (props: Record<string, any>) => void
}

export function ControlsPanel({ story, props, onPropsChange }: ControlsPanelProps) {
  const [activeTab, setActiveTab] = useState<'controls' | 'variants'>('controls')

  const handleControlChange = (key: string, value: any) => {
    // Preserve the operation object when updating other props
    const newProps = {
      ...props,
      [key]: value,
    }
    // If updating a non-operation prop, ensure operation is preserved
    if (key !== 'operation' && props.operation) {
      newProps.operation = props.operation
    }
    onPropsChange(newProps)
  }

  const handleReset = () => {
    onPropsChange(story.defaultProps)
  }

  const handleVariantSelect = (variant: typeof story.stories[0]) => {
    onPropsChange({
      ...story.defaultProps,
      ...variant.props,
    })
  }

  const renderControl = (key: string, config: ControlConfig) => {
    const value = props[key] !== undefined ? props[key] : (config.defaultValue !== undefined ? config.defaultValue : (config.type === 'string' ? '' : config.type === 'number' ? 0 : config.type === 'boolean' ? false : ''))

    switch (config.type) {
      case 'string':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {config.label}
              {config.optional && <span className="text-muted-foreground ml-1">(opcional)</span>}
            </Label>
            <Input
              id={key}
              type="text"
              value={value ?? ''}
              onChange={(e) => handleControlChange(key, e.target.value)}
            />
          </div>
        )

      case 'number':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {config.label}
              {config.optional && <span className="text-muted-foreground ml-1">(opcional)</span>}
            </Label>
            <div className="flex gap-2">
              <Input
                id={key}
                type="number"
                value={value ?? 0}
                min={config.min}
                max={config.max}
                step={config.step ?? 1}
                onChange={(e) => handleControlChange(key, parseFloat(e.target.value) || 0)}
                className="flex-1"
              />
              {config.min !== undefined && config.max !== undefined && (
                <input
                  type="range"
                  min={config.min}
                  max={config.max}
                  step={config.step ?? 1}
                  value={value ?? 0}
                  onChange={(e) => handleControlChange(key, parseFloat(e.target.value))}
                  className="w-24"
                />
              )}
            </div>
          </div>
        )

      case 'boolean':
        return (
          <div key={key} className="flex items-center justify-between">
            <Label htmlFor={key}>
              {config.label}
              {config.optional && <span className="text-muted-foreground ml-1">(opcional)</span>}
            </Label>
            <Button
              id={key}
              variant={value ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleControlChange(key, !value)}
            >
              {value ? 'Sí' : 'No'}
            </Button>
          </div>
        )

      case 'enum':
        const enumValue = value ?? (config.defaultValue ?? (config.optional ? '' : config.options?.[0] ?? ''))
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {config.label}
              {config.optional && <span className="text-muted-foreground ml-1">(opcional)</span>}
            </Label>
            <select
              id={key}
              value={enumValue}
              onChange={(e) => {
                const newValue = e.target.value
                handleControlChange(key, newValue || undefined)
              }}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {config.optional && <option value="">Ninguno</option>}
              {config.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )

      case 'date':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {config.label}
              {config.optional && <span className="text-muted-foreground ml-1">(opcional)</span>}
            </Label>
            <Input
              id={key}
              type="datetime-local"
              value={value ? new Date(value).toISOString().slice(0, 16) : ''}
              onChange={(e) => handleControlChange(key, e.target.value ? new Date(e.target.value).toISOString() : null)}
            />
          </div>
        )

      case 'object':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {config.label}
              {config.optional && <span className="text-muted-foreground ml-1">(opcional)</span>}
            </Label>
            <textarea
              id={key}
              value={typeof value === 'string' ? value : JSON.stringify(value ?? {}, null, 2)}
              onChange={(e) => {
                const textValue = e.target.value
                // Store as string for JSON editor, component will parse it
                handleControlChange(key, textValue)
              }}
              className="flex min-h-[200px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono text-xs resize-y"
              placeholder="{}"
            />
            <p className="text-xs text-muted-foreground">
              Edita el JSON directamente. Debe incluir: sale, allocations, method, totals
            </p>
          </div>
        )

      case 'function':
        return (
          <div key={key} className="space-y-2">
            <Label>{config.label}</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (value) {
                  value()
                }
              }}
            >
              Ejecutar
            </Button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            <CardTitle className="text-base">Controles</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset} title="Resetear">
            <RotateCcw className="h-3 w-3" />
          </Button>
        </div>
        <CardDescription className="text-xs">{story.meta.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="controls" className="text-xs">Controles</TabsTrigger>
            <TabsTrigger value="variants" className="text-xs">Variantes</TabsTrigger>
          </TabsList>

          <TabsContent value="controls" className="space-y-4 mt-0">
            {Object.entries(story.controls).map(([key, config]) => (
              <div key={key}>
                {renderControl(key, config)}
              </div>
            ))}
          </TabsContent>

          <TabsContent value="variants" className="space-y-2 mt-0">
            {story.stories && story.stories.length > 0 ? (
              story.stories.map((variant, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start text-left h-auto py-2"
                  onClick={() => handleVariantSelect(variant)}
                >
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{variant.name}</span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {JSON.stringify(variant.props)}
                    </span>
                  </div>
                </Button>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hay variantes disponibles
              </p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
