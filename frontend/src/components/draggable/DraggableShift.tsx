import { useDraggable } from '@dnd-kit/core'
import { ClockIcon } from '@heroicons/react/24/outline'
import { Shift } from '../../types'
import { DragItem } from '../../contexts/DragContext'

interface DraggableShiftProps {
  shift: Shift
  children?: React.ReactNode
}

export default function DraggableShift({ shift, children }: DraggableShiftProps) {
  const dragData: DragItem = {
    id: shift.id,
    type: 'shift',
    data: shift,
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `shift-${shift.id}`,
    data: dragData,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  const shiftTypeColors = {
    MORNING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    AFTERNOON: 'bg-orange-100 text-orange-700 border-orange-200',
    EVENING: 'bg-purple-100 text-purple-700 border-purple-200',
    NIGHT: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  }

  const shiftTypeNames = {
    MORNING: '早班',
    AFTERNOON: '中班',
    EVENING: '晚班',
    NIGHT: '夜班',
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
        ${children ? '' : 'bg-white border border-gray-200 rounded-lg p-3 hover:border-purple-300 transition-colors'}
      `}
    >
      {children || (
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              shiftTypeColors[shift.shiftType as keyof typeof shiftTypeColors]
            }`}>
              <ClockIcon className="w-6 h-6" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {shift.name}
            </p>
            <p className="text-sm text-gray-500 truncate">
              {shift.startTime} - {shift.endTime}
            </p>
            <div className="flex items-center mt-1">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                shiftTypeColors[shift.shiftType as keyof typeof shiftTypeColors]
              }`}>
                {shiftTypeNames[shift.shiftType as keyof typeof shiftTypeNames]}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}