import { useState } from 'react'
import { Search, Component as ComponentIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { ComponentStory } from './types'

interface ComponentListProps {
  stories: ComponentStory[]
  selectedStory: ComponentStory | null
  onSelectStory: (story: ComponentStory) => void
}

export function ComponentList({ stories, selectedStory, onSelectStory }: ComponentListProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredStories = stories.filter((story) =>
    story.meta.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    story.meta.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    story.meta.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const groupedStories = filteredStories.reduce((acc, story) => {
    if (!acc[story.meta.category]) {
      acc[story.meta.category] = []
    }
    acc[story.meta.category].push(story)
    return acc
  }, {} as Record<string, ComponentStory[]>)

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar componente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto p-2">
        {Object.entries(groupedStories).map(([category, categoryStories]) => (
          <div key={category} className="mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">
              {category}
            </h3>
            <div className="space-y-1">
              {categoryStories.map((story) => (
                <button
                  key={story.meta.name}
                  onClick={() => onSelectStory(story)}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2',
                    selectedStory?.meta.name === story.meta.name
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-foreground'
                  )}
                >
                  <ComponentIcon className="h-4 w-4 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{story.meta.name}</div>
                    <div className={cn(
                      'text-xs truncate',
                      selectedStory?.meta.name === story.meta.name
                        ? 'text-primary-foreground/80'
                        : 'text-muted-foreground'
                    )}>
                      {story.meta.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
        {filteredStories.length === 0 && (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No se encontraron componentes
          </div>
        )}
      </div>
    </Card>
  )
}
