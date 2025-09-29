import { useDroppable } from '@dnd-kit/core'
import { ReactNode } from 'react'

interface DroppableTimeSlotProps {
  id: string
  date: Date
  hour: number
  children?: ReactNode
  className?: string
  data?: any
}

export default function DroppableTimeSlot({ 
  id, 
  date, 
  hour, 
  children, 
  className = '',
  data 
}: DroppableTimeSlotProps) {
  const {
    isOver,
    setNodeRef,
  } = useDroppable({
    id,
    data: {
      type: 'time-slot',
      date,
      hour,
      ...data,
    },
  })

  return (
    <div
      ref={setNodeRef}
      className={`
        min-h-[60px] border border-gray-200 rounded-lg p-2
        transition-colors duration-200
        ${isOver ? 'bg-blue-50 border-blue-300' : 'bg-white hover:bg-gray-50'}
        ${className}
      `}
    >
      {children}
      {isOver && (
        <div className="absolute inset-0 bg-blue-100 bg-opacity-50 border-2 border-blue-400 border-dashed rounded-lg flex items-center justify-center">
          <span className="text-blue-600 text-sm font-medium">放置到這裡</span>
        </div>
      )}
    </div>
  )
}