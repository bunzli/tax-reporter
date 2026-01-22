import { useState, useMemo } from 'react'
import { Code2 } from 'lucide-react'
import { ComponentList } from './ComponentList'
import { StoryViewer } from './StoryViewer'
import type { ComponentStory } from './types'
import { allStories } from './stories/index'

export function StorybookPage() {
  const [selectedStory, setSelectedStory] = useState<ComponentStory | null>(
    allStories[0] || null
  )

  const Component = useMemo(() => {
    if (!selectedStory) return null
    return selectedStory.component
  }, [selectedStory])

  if (!selectedStory || !Component) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <Code2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No hay componentes disponibles</h2>
          <p className="text-muted-foreground">Agrega stories para comenzar</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card px-6 py-4">
        <div className="flex items-center gap-3">
          <Code2 className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-xl font-bold">Storybook</h1>
            <p className="text-sm text-muted-foreground">
              Desarrollo y prueba de componentes
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 shrink-0">
          <ComponentList
            stories={allStories}
            selectedStory={selectedStory}
            onSelectStory={setSelectedStory}
          />
        </div>

        {/* Story Viewer */}
        <div className="flex-1 min-w-0">
          <StoryViewer story={selectedStory} component={Component} />
        </div>
      </div>
    </div>
  )
}
