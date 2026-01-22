import { useState, useEffect } from 'react'
import { ViewportContainer } from './ViewportContainer'
import { ControlsPanel } from './ControlsPanel'
import type { ComponentStory, ViewportSize } from './types'

interface StoryViewerProps {
  story: ComponentStory
  component: React.ComponentType<any>
}

export function StoryViewer({ story, component: Component }: StoryViewerProps) {
  const [props, setProps] = useState<Record<string, any>>(story.defaultProps)
  const [viewportSize, setViewportSize] = useState<ViewportSize>({ width: 1024, height: 768 })

  useEffect(() => {
    // Deep clone to avoid reference issues
    setProps(JSON.parse(JSON.stringify(story.defaultProps)))
  }, [story])

  const handlePropsChange = (newProps: Record<string, any>) => {
    setProps(newProps)
  }

  return (
    <div className="flex h-full gap-4">
      {/* Main Viewport Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <ViewportContainer
          initialWidth={viewportSize.width}
          initialHeight={viewportSize.height}
          onSizeChange={setViewportSize}
        >
          <div className="p-8 h-full w-full flex items-center justify-center overflow-auto">
            <div className="w-full max-w-full">
              <Component {...props} />
            </div>
          </div>
        </ViewportContainer>
      </div>

      {/* Controls Panel */}
      <div className="w-80 shrink-0">
        <ControlsPanel
          story={story}
          props={props}
          onPropsChange={handlePropsChange}
        />
      </div>
    </div>
  )
}
