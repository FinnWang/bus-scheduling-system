import { useDraggable } from '@dnd-kit/core'
import { TruckIcon } from '@heroicons/react/24/outline'
import { Bus } from '../../types'
import { DragItem } from '../../contexts/DragContext'

interface DraggableBusProps {
  bus: Bus
  children?: React.ReactNode
}

export default function DraggableBus({ bus, children }: DraggableBusProps) {
  const dragData: DragItem = {
    id: bus.id,
    type: 'bus',
    data: bus,
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `bus-${bus.id}`,
    data: dragData,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  const statusColors = {
    AVAILABLE: 'bg-green-100 text-green-600',
    MAINTENANCE: 'bg-yellow-100 text-yellow-600',
    UNAVAILABLE: 'bg-red-100 text-red-600',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50' : 'opacity-100'}
        ${children ? '' : 'bg-white border border-gray-200 rounded-lg p-3 hover:border-green-300 transition-colors'}
      `}
    >
      {children || (
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              statusColors[bus.status as keyof typeof statusColors]
            }`}>
              <TruckIcon className="w-6 h-6" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {bus.plateNumber}
            </p>
            <p className="text-sm text-gray-500 truncate">
              {bus.model}
            </p>
            <p className="text-xs text-gray-400">
              {bus.seats} 人座
            </p>
          </div>
        </div>
      )}
    </div>
  )
}