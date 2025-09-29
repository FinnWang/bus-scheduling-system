import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { useDragContext, DragItem } from '../../contexts/DragContext'
import { Driver, Bus, Shift, Schedule } from '../../types'

interface TimeSlotDropZoneProps {
  resourceId: string
  resourceType: 'driver' | 'bus'
  timeSlot: {
    startTime: string
    endTime: string
    date: Date
  }
  onDrop: (dragItem: DragItem, timeSlot: any) => void
  className?: string
  children?: React.ReactNode
}

export default function TimeSlotDropZone({
  resourceId,
  resourceType,
  timeSlot,
  onDrop,
  className = '',
  children
}: TimeSlotDropZoneProps) {
  const { activeItem } = useDragContext()
  
  const dropZoneId = `timeslot-${resourceId}-${timeSlot.startTime}-${timeSlot.endTime}`
  
  const { isOver, setNodeRef } = useDroppable({
    id: dropZoneId,
    data: {
      type: 'time-slot',
      resourceId,
      resourceType,
      timeSlot,
      onDrop: (dragItem: DragItem) => onDrop(dragItem, timeSlot)
    }
  })

  // 檢查是否為有效的拖曳目標
  const isValidDropTarget = React.useMemo(() => {
    if (!activeItem) return false
    
    switch (activeItem.type) {
      case 'driver':
        // 司機只能拖曳到司機檢視模式的時間槽
        return resourceType === 'driver' && resourceId === (activeItem.data as Driver).id
      
      case 'bus':
        // 公車只能拖曳到公車檢視模式的時間槽
        return resourceType === 'bus' && resourceId === (activeItem.data as Bus).id
      
      case 'shift':
        // 班次可以拖曳到任何時間槽
        return true
      
      case 'driver-bus-team':
        // 司機-公車組合可以拖曳到任何時間槽，但需要檢查資源狀態
        const team = activeItem.data as any
        const driverAvailable = team.driver?.status?.toUpperCase() === 'AVAILABLE'
        const busAvailable = team.bus?.status?.toUpperCase() === 'AVAILABLE'
        return driverAvailable && busAvailable
      
      case 'schedule':
        // 現有排班可以移動到任何時間槽
        return true
      
      default:
        return false
    }
  }, [activeItem, resourceType, resourceId])

  // 獲取拖曳懸停的視覺化樣式
  const getHoverStyles = () => {
    if (!isOver || !activeItem) return ''
    
    if (isValidDropTarget) {
      return 'bg-green-100 border-2 border-green-400 border-dashed'
    } else {
      return 'bg-red-100 border-2 border-red-400 border-dashed'
    }
  }

  // 獲取提示訊息
  const getHintMessage = () => {
    if (!isOver || !activeItem) return null
    
    if (isValidDropTarget) {
      switch (activeItem.type) {
        case 'driver':
          return `建立 ${(activeItem.data as Driver).name} 的排班`
        case 'bus':
          return `建立 ${(activeItem.data as Bus).plateNumber} 的排班`
        case 'shift':
          return `建立 ${(activeItem.data as Shift).name} 排班`
        case 'driver-bus-team':
          const team = activeItem.data as any
          return `建立 ${team.name} 組合排班`
        case 'schedule':
          return '移動排班到此時段'
        default:
          return '建立排班'
      }
    } else {
      // 提供更具體的錯誤訊息
      if (activeItem.type === 'driver-bus-team') {
        const team = activeItem.data as any
        const driverAvailable = team.driver?.status?.toUpperCase() === 'AVAILABLE'
        const busAvailable = team.bus?.status?.toUpperCase() === 'AVAILABLE'
        
        if (!driverAvailable && !busAvailable) {
          return `司機 ${team.driver?.name} 和公車 ${team.bus?.plateNumber} 都不可用`
        } else if (!driverAvailable) {
          return `司機 ${team.driver?.name} 目前不可用`
        } else if (!busAvailable) {
          return `公車 ${team.bus?.plateNumber} 目前不可用`
        }
      }
      return '無效的拖曳目標'
    }
  }

  return (
    <div
      ref={setNodeRef}
      className={`
        relative min-h-[60px] transition-all duration-200 ease-in-out
        ${getHoverStyles()}
        ${className}
      `}
    >
      {children}
      
      {/* 拖曳懸停提示 */}
      {isOver && (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className={`
            px-3 py-1 rounded-md text-sm font-medium shadow-lg
            ${isValidDropTarget 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 text-white'
            }
          `}>
            {getHintMessage()}
          </div>
        </div>
      )}
      
      {/* 預設的空白狀態提示 */}
      {!children && !isOver && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <div className="text-xs text-gray-400 bg-white bg-opacity-80 px-2 py-1 rounded">
            拖曳到此處建立排班
          </div>
        </div>
      )}
    </div>
  )
}