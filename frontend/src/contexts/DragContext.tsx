import React, { createContext, useContext, ReactNode } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCenter,
} from '@dnd-kit/core'
import { useAppStore } from '../stores'
import { Driver, Bus, Shift, Schedule, DriverBusTeam } from '../types'

interface DragContextType {
  // 拖曳狀態
  isDragging: boolean
  activeItem: DragItem | null
  
  // 拖曳處理函數
  handleDragStart: (event: DragStartEvent) => void
  handleDragOver: (event: DragOverEvent) => void
  handleDragEnd: (event: DragEndEvent) => void
}

export interface DragItem {
  id: string
  type: 'driver' | 'bus' | 'shift' | 'schedule' | 'driver-bus-team'
  data: Driver | Bus | Shift | Schedule | DriverBusTeam | any
}

const DragContextValue = createContext<DragContextType | null>(null)

interface DragProviderProps {
  children: ReactNode
}

export function DragProvider({ children }: DragProviderProps) {
  const { 
    setLoading
  } = useAppStore()

  const [activeItem, setActiveItem] = React.useState<DragItem | null>(null)

  // 配置感應器
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px 移動距離後才開始拖曳
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    
    // 從 active.data.current 中獲取拖曳項目資訊
    const dragData = active.data.current as DragItem
    setActiveItem(dragData)
    
    console.log('🚀 拖曳開始:', {
      id: active.id,
      dragData,
      type: dragData?.type,
      itemName: dragData?.type === 'driver' ? dragData.data.name : dragData?.type === 'bus' ? dragData.data.plateNumber : 'unknown'
    })
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    
    if (!over) return
    
    const dragItem = active.data.current as DragItem
    const dropTarget = over.data.current
    
    // 處理拖曳懸停邏輯
    console.log('🎯 拖曳懸停:', { 
      activeId: active.id, 
      overId: over.id,
      dragType: dragItem?.type,
      dropType: dropTarget?.type,
      overData: dropTarget
    })
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    
    setActiveItem(null)
    
    if (!over) {
      console.log('拖曳取消')
      return
    }

    const dragItem = active.data.current as DragItem
    const dropTarget = over.data.current

    console.log('🎯 拖曳結束:', { 
      dragItem, 
      dropTarget,
      activeId: active.id,
      overId: over.id,
      hasOnDrop: !!(dropTarget && dropTarget.onDrop)
    })

    // 特殊處理組合建立器的拖曳
    if (dropTarget && dropTarget.type === 'team-builder') {
      console.log('🎯 處理組合建立器拖曳')
      handleTeamBuilderDrop(dragItem, dropTarget)
      return
    }

    // 檢查 dropTarget 是否有自定義的處理函數
    if (dropTarget && typeof dropTarget.onDrop === 'function') {
      try {
        console.log('🎯 調用自定義 onDrop 函數')
        setLoading(true)
        dropTarget.onDrop(dragItem)
      } catch (error) {
        console.error('拖曳處理錯誤:', error)
      } finally {
        setLoading(false)
      }
      return
    }

    // 根據拖曳類型處理不同的邏輯
    try {
      setLoading(true)
      
      switch (dragItem.type) {
        case 'driver':
          await handleDriverDrop(dragItem, dropTarget, over.id)
          break
        case 'bus':
          await handleBusDrop(dragItem, dropTarget, over.id)
          break
        case 'shift':
          await handleShiftDrop(dragItem, dropTarget, over.id)
          break
        case 'driver-bus-team':
          await handleTeamDrop(dragItem, dropTarget, over.id)
          break
        case 'schedule':
          // 處理現有排班的移動
          console.log('處理排班移動:', dragItem)
          break
        default:
          console.log('未知的拖曳類型:', dragItem.type)
      }
    } catch (error) {
      console.error('拖曳處理錯誤:', error)
    } finally {
      setLoading(false)
    }
  }

  // 處理司機拖曳
  const handleDriverDrop = async (dragItem: DragItem, dropTarget: any, overId: string | number) => {
    console.log('處理司機拖曳:', { dragItem, dropTarget, overId })
    
    // 如果是拖曳到時間槽，由時間槽的 onDrop 處理
    if (dropTarget?.type === 'time-slot') {
      // 已經在 handleDragEnd 中處理了
      return
    }
    
    // 其他拖曳邏輯...
  }

  // 處理公車拖曳
  const handleBusDrop = async (dragItem: DragItem, dropTarget: any, overId: string | number) => {
    console.log('處理公車拖曳:', { dragItem, dropTarget, overId })
    
    // 如果是拖曳到時間槽，由時間槽的 onDrop 處理
    if (dropTarget?.type === 'time-slot') {
      // 已經在 handleDragEnd 中處理了
      return
    }
    
    // 其他拖曳邏輯...
  }

  // 處理司機-公車組合拖曳
  const handleTeamDrop = async (dragItem: DragItem, dropTarget: any, overId: string | number) => {
    console.log('處理組合拖曳:', { dragItem, dropTarget, overId })
    
    // 如果是拖曳到時間槽，由時間槽的 onDrop 處理
    if (dropTarget?.type === 'time-slot') {
      // 已經在 handleDragEnd 中處理了
      return
    }
    
    // 其他拖曳邏輯...
  }

  // 處理班次拖曳
  const handleShiftDrop = async (dragItem: DragItem, dropTarget: any, overId: string | number) => {
    console.log('處理班次拖曳:', { dragItem, dropTarget, overId })
    
    // 如果是拖曳到時間槽，由時間槽的 onDrop 處理
    if (dropTarget?.type === 'time-slot') {
      // 已經在 handleDragEnd 中處理了
      return
    }
    
    // 其他拖曳邏輯...
  }

  // 處理組合建立器的拖曳
  const handleTeamBuilderDrop = (dragItem: DragItem, dropTarget: any) => {
    console.log('🎯 處理組合建立器拖曳:', { dragItem, dropTarget })
    
    // 觸發自定義事件來通知 TeamBuilder 組件
    const event = new CustomEvent('teamBuilderDrop', {
      detail: { dragItem, dropTarget }
    })
    window.dispatchEvent(event)
  }

  const contextValue: DragContextType = {
    isDragging: activeItem !== null,
    activeItem,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  }

  return (
    <DragContextValue.Provider value={contextValue}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {children}
        <DragOverlay>
          {activeItem && <DragOverlayContent item={activeItem} />}
        </DragOverlay>
      </DndContext>
    </DragContextValue.Provider>
  )
}

// 拖曳覆蓋層內容
function DragOverlayContent({ item }: { item: DragItem }) {
  switch (item.type) {
    case 'driver':
      return (
        <div className="bg-white border-2 border-blue-500 rounded-lg p-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">司</span>
            </div>
            <span className="font-medium">{(item.data as Driver).name}</span>
          </div>
        </div>
      )
    case 'bus':
      return (
        <div className="bg-white border-2 border-green-500 rounded-lg p-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">車</span>
            </div>
            <span className="font-medium">{(item.data as Bus).plateNumber}</span>
          </div>
        </div>
      )
    case 'shift':
      return (
        <div className="bg-white border-2 border-orange-500 rounded-lg p-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">班</span>
            </div>
            <span className="font-medium">{(item.data as Shift).name}</span>
          </div>
        </div>
      )
    case 'driver-bus-team':
      return (
        <div className="bg-white border-2 border-purple-500 rounded-lg p-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">組</span>
            </div>
            <span className="font-medium">{(item.data as DriverBusTeam).name}</span>
          </div>
        </div>
      )
    default:
      return (
        <div className="bg-white border-2 border-gray-500 rounded-lg p-3 shadow-lg">
          <span>拖曳中...</span>
        </div>
      )
  }
}

export function useDragContext() {
  const context = useContext(DragContextValue)
  if (!context) {
    throw new Error('useDragContext must be used within a DragProvider')
  }
  return context
}