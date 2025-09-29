import { useDraggable } from '@dnd-kit/core'
import { UserIcon } from '@heroicons/react/24/outline'
import { Driver } from '../../types'
import { DragItem } from '../../contexts/DragContext'

interface DraggableDriverProps {
  driver: Driver
  children?: React.ReactNode
}

export default function DraggableDriver({ driver, children }: DraggableDriverProps) {
  const dragData: DragItem = {
    id: driver.id,
    type: 'driver',
    data: driver,
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `driver-${driver.id}`,
    data: dragData,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50' : 'opacity-100'}
        ${children ? '' : 'bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition-colors'}
      `}
    >
      {children || (
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {driver.name}
            </p>
            <p className="text-sm text-gray-500 truncate">
              {driver.employeeId}
            </p>
            {driver.shiftGroup && (
              <div className="flex items-center mt-1">
                <div 
                  className="w-2 h-2 rounded-full mr-1" 
                  style={{ backgroundColor: driver.shiftGroup.color }}
                ></div>
                <span className="text-xs text-gray-400">
                  {driver.shiftGroup.name}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}