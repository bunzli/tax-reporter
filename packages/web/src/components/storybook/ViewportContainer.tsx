import { useState, useRef, useEffect, useCallback } from 'react'
import { Maximize2, Minimize2, RotateCcw, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { VIEWPORT_PRESETS, type ViewportPreset, type ViewportSize } from './types'

interface ViewportContainerProps {
  children: React.ReactNode
  initialWidth?: number
  initialHeight?: number
  initialPreset?: ViewportPreset
  onSizeChange?: (size: ViewportSize) => void
}

type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | null

export function ViewportContainer({
  children,
  initialWidth = 1024,
  initialHeight = 768,
  initialPreset = 'desktop',
  onSizeChange,
}: ViewportContainerProps) {
  const [size, setSize] = useState<ViewportSize>({
    width: initialWidth,
    height: initialHeight,
  })
  const [preset, setPreset] = useState<ViewportPreset>(initialPreset)
  const [isResizing, setIsResizing] = useState(false)
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle>(null)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [startSize, setStartSize] = useState<ViewportSize>({ width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const handlePresetChange = (newPreset: ViewportPreset) => {
    const presetSize = VIEWPORT_PRESETS[newPreset]
    setPreset(newPreset)
    setSize(presetSize)
    onSizeChange?.(presetSize)
  }

  const handleReset = () => {
    const presetSize = VIEWPORT_PRESETS[preset]
    setSize(presetSize)
    onSizeChange?.(presetSize)
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, handle: ResizeHandle) => {
    e.preventDefault()
    e.stopPropagation()
    // Only start resizing if clicking on the handle itself
    if (e.target === e.currentTarget || (e.currentTarget as HTMLElement).contains(e.target as Node)) {
      setIsResizing(true)
      setResizeHandle(handle)
      setStartPos({ x: e.clientX, y: e.clientY })
      setStartSize(size)
    }
  }, [size])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !resizeHandle) return

    const deltaX = e.clientX - startPos.x
    const deltaY = e.clientY - startPos.y

    let newWidth = startSize.width
    let newHeight = startSize.height

    if (resizeHandle.includes('e')) {
      newWidth = Math.max(200, startSize.width + deltaX)
    }
    if (resizeHandle.includes('w')) {
      newWidth = Math.max(200, startSize.width - deltaX)
    }
    if (resizeHandle.includes('s')) {
      newHeight = Math.max(200, startSize.height + deltaY)
    }
    if (resizeHandle.includes('n')) {
      newHeight = Math.max(200, startSize.height - deltaY)
    }

    // Snap to common sizes
    const snapThreshold = 10
    const commonWidths = [375, 768, 1024, 1280, 1920]
    const commonHeights = [667, 768, 1024, 1080]

    const snappedWidth = commonWidths.find(w => Math.abs(newWidth - w) < snapThreshold) || newWidth
    const snappedHeight = commonHeights.find(h => Math.abs(newHeight - h) < snapThreshold) || newHeight

    const newSize = { width: snappedWidth, height: snappedHeight }
    setSize(newSize)
    setPreset('custom')
    onSizeChange?.(newSize)
  }, [isResizing, resizeHandle, startPos, startSize, onSizeChange])

  const handleMouseUp = useCallback(() => {
    setIsResizing(false)
    setResizeHandle(null)
  }, [])

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isResizing, handleMouseMove, handleMouseUp])

  const ResizeHandle = ({ position, className }: { position: ResizeHandle; className?: string }) => (
    <div
      className={cn(
        'absolute bg-primary/20 hover:bg-primary/40 transition-colors cursor-resize z-10',
        position === 'n' && 'top-0 left-0 right-0 h-2 cursor-ns-resize',
        position === 's' && 'bottom-0 left-0 right-0 h-2 cursor-ns-resize',
        position === 'e' && 'top-0 right-0 bottom-0 w-2 cursor-ew-resize',
        position === 'w' && 'top-0 left-0 bottom-0 w-2 cursor-ew-resize',
        position === 'ne' && 'top-0 right-0 w-4 h-4 cursor-nesw-resize',
        position === 'nw' && 'top-0 left-0 w-4 h-4 cursor-nwse-resize',
        position === 'se' && 'bottom-0 right-0 w-4 h-4 cursor-nwse-resize',
        position === 'sw' && 'bottom-0 left-0 w-4 h-4 cursor-nesw-resize',
        className
      )}
      onMouseDown={(e) => {
        e.stopPropagation()
        handleMouseDown(e, position)
      }}
    />
  )

  return (
    <div className="flex flex-col h-full">
      {/* Viewport Controls */}
      <div className="flex items-center justify-between p-2 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">
            {size.width} × {size.height}px
          </span>
          <div className="flex gap-1">
            {(['mobile', 'tablet', 'desktop', 'wide'] as ViewportPreset[]).map((p) => (
              <Button
                key={p}
                variant={preset === p ? 'default' : 'outline'}
                size="sm"
                className="h-7 text-xs px-2"
                onClick={() => handlePresetChange(p)}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Button>
            ))}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7"
          onClick={handleReset}
          title="Resetear tamaño"
        >
          <RotateCcw className="h-3 w-3" />
        </Button>
      </div>

      {/* Viewport */}
      <div className="flex-1 overflow-auto bg-gradient-to-br from-muted/20 to-muted/40 p-8">
        <div className="flex items-center justify-center min-h-full">
          <Card
            ref={containerRef}
            className={cn(
              'relative bg-background shadow-2xl border-2 transition-all',
              isResizing && 'select-none'
            )}
            style={{
              width: `${size.width}px`,
              height: `${size.height}px`,
              minWidth: '200px',
              minHeight: '200px',
            }}
          >
            {/* Resize Handles */}
            <ResizeHandle position="n" />
            <ResizeHandle position="s" />
            <ResizeHandle position="e" />
            <ResizeHandle position="w" />
            <ResizeHandle position="ne" />
            <ResizeHandle position="nw" />
            <ResizeHandle position="se" />
            <ResizeHandle position="sw" />

            {/* Content */}
            <div className="h-full w-full overflow-auto" onClick={(e) => e.stopPropagation()}>
              {children}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
