import { summaryCardStory } from './SummaryCard.story'
import { profitBadgeStory } from './ProfitBadge.story'
import { methodTabsStory } from './MethodTabs.story'
import { dateRangePickerStory } from './DateRangePicker.story'
import { editablePriceStory } from './EditablePrice.story'
import { fileUploaderStory } from './FileUploader.story'
import { operationCardStory } from './OperationCard.story'
import { allocationDetailStory } from './AllocationDetail.story'
import { buttonStory } from './Button.story'
import { badgeStory } from './Badge.story'
import { cardStory } from './Card.story'
import { inputStory } from './Input.story'
import { labelStory } from './Label.story'
import { skeletonStory } from './Skeleton.story'
import type { ComponentStory } from '../types'

export const allStories: ComponentStory[] = [
  // UI Components (atoms)
  buttonStory,
  badgeStory,
  cardStory,
  inputStory,
  labelStory,
  skeletonStory,
  // Feature Components
  summaryCardStory,
  profitBadgeStory,
  methodTabsStory,
  dateRangePickerStory,
  editablePriceStory,
  fileUploaderStory,
  operationCardStory,
  allocationDetailStory,
]
