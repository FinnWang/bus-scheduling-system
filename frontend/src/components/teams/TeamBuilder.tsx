import React, { useState } from 'react'
import DraggableDriver from '../draggable/DraggableDriver'
import DraggableBus from '../draggable/DraggableBus'
import { useDroppable } from '@dnd-kit/core'
import Button from '../ui/Button'
import { Driver, Bus } from '../../types'
import { UserGroupIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface TeamBuilderProps {
  drivers: Driver[]
  buses: Bus[]
  onCreateTeam: (data: any) => void
  onClose: () => void
}

interface TeamPair {
  driver: Driver
  bus: Bus
  priority: number
}

export default function TeamBuilder({ drivers, buses, onCreateTeam, onClose }: TeamBuilderProps) {
  const [teamPairs, setTeamPairs] = useState<TeamPair[]>([])

  // 過濾可用的司機和公車
  const availableDrivers = drivers.filter(d => d.status === 'AVAILABLE')
  const availableBuses = buses.filter(b => b.status === 'AVAILABLE')

  // 處理拖曳建立組合
  const handleTeamCreated = (driver: Driver, bus: Bus) => {
    console.log('建立組合:', { driver: driver.name, bus: bus.plateNumber })
    setTeamPairs(prev => [...prev, { driver, bus, priority: 1 }])
  }

  const handleCreateAllTeams = () => {
    teamPairs.forEach((pair) => {
      const teamData = {
        driverId: pair.driver.id,
        busId: pair.bus.id,
        name: `${pair.driver.name}-${pair.bus.plateNumber}`,
        priority: pair.priority,
      }
      onCreateTeam(teamData)
    })
    onClose()
  }

  const removePair = (index: number) => {
    setTeamPairs(prev => prev.filter((_, i) => i !== index))
  }

  const updatePriority = (index: number, priority: number) => {
    setTeamPairs(prev => prev.map((pair, i) => 
      i === index ? { ...pair, priority } : pair
    ))
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">拖曳建立組合</h3>
        <p className="mt-1 text-sm text-gray-500">
          將司機拖曳到公車上建立組合，或將公車拖曳到司機上
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 司機列表 */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900">可用司機</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {availableDrivers.map((driver) => (
              <DraggableDriver key={driver.id} driver={driver} />
            ))}
          </div>
        </div>

        {/* 組合放置區域 */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900 text-center">
            🎯 拖曳建立區域
          </h4>
          <div className="relative">
            <TeamDropZone onTeamCreated={handleTeamCreated} />
            {/* 添加指示箭頭 */}
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
              <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full animate-bounce">
                拖曳到此
              </div>
            </div>
          </div>
        </div>

        {/* 公車列表 */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900">可用公車</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {availableBuses.map((bus) => (
              <DraggableBus key={bus.id} bus={bus} />
            ))}
          </div>
        </div>
      </div>

      {/* 已建立的組合 */}
      {teamPairs.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900">
            待建立的組合 ({teamPairs.length})
          </h4>
          <div className="space-y-2">
            {teamPairs.map((pair, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-medium">司</span>
                    </div>
                    <span className="text-sm font-medium">{pair.driver.name}</span>
                  </div>
                  <span className="text-gray-400">+</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-medium">車</span>
                    </div>
                    <span className="text-sm font-medium">{pair.bus.plateNumber}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={pair.priority}
                    onChange={(e) => updatePriority(index, Number(e.target.value))}
                    className="text-xs border border-gray-300 rounded px-2 py-1"
                  >
                    <option value={1}>主要</option>
                    <option value={2}>備用</option>
                    <option value={3}>後備</option>
                  </select>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removePair(index)}
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-6 border-t">
        <Button variant="secondary" onClick={onClose}>
          取消
        </Button>
        <Button 
          onClick={handleCreateAllTeams}
          disabled={teamPairs.length === 0}
        >
          建立 {teamPairs.length} 個組合
        </Button>
      </div>
    </div>
  )
}

// 組合放置區域
function TeamDropZone({ onTeamCreated }: { onTeamCreated: (driver: Driver, bus: Bus) => void }) {
  const [droppedItems, setDroppedItems] = useState<{ driver?: Driver; bus?: Bus }>({})

  const { isOver, setNodeRef } = useDroppable({
    id: 'team-drop-zone',
    data: {
      type: 'team-builder',
      accepts: ['driver', 'bus'],
    },
  })

  // 監聽全局拖曳事件
  React.useEffect(() => {
    const handleTeamBuilderDrop = (event: CustomEvent) => {
      const { dragItem } = event.detail
      console.log('🎯 TeamDropZone 接收到自定義事件:', dragItem)
      
      if (dragItem.type === 'driver') {
        console.log('✅ 添加司機到組合區域:', dragItem.data.name)
        setDroppedItems(prev => ({ ...prev, driver: dragItem.data }))
      } else if (dragItem.type === 'bus') {
        console.log('✅ 添加公車到組合區域:', dragItem.data.plateNumber)
        setDroppedItems(prev => ({ ...prev, bus: dragItem.data }))
      }
    }

    console.log('🔧 TeamDropZone 監聽器已設置')
    window.addEventListener('teamBuilderDrop', handleTeamBuilderDrop as EventListener)
    
    return () => {
      console.log('🔧 TeamDropZone 監聽器已移除')
      window.removeEventListener('teamBuilderDrop', handleTeamBuilderDrop as EventListener)
    }
  }, [])

  // 處理拖曳放置
  React.useEffect(() => {
    if (droppedItems.driver && droppedItems.bus) {
      onTeamCreated(droppedItems.driver, droppedItems.bus)
      setDroppedItems({})
    }
  }, [droppedItems, onTeamCreated])

  return (
    <div
      ref={setNodeRef}
      className={`
        min-h-48 border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 relative
        ${isOver ? 'border-blue-400 bg-blue-50 scale-105 shadow-lg' : 'border-gray-300 bg-gray-50 hover:border-gray-400'}
      `}
    >
      {/* 拖曳懸停時的動畫效果 */}
      {isOver && (
        <div className="absolute inset-0 border-2 border-blue-400 rounded-lg animate-pulse bg-blue-100 opacity-30"></div>
      )}
      
      <UserGroupIcon className={`mx-auto h-12 w-12 mb-3 transition-all duration-200 ${
        isOver ? 'text-blue-500 scale-110' : 'text-gray-400'
      }`} />
      
      <p className={`text-sm font-medium mb-2 transition-colors ${
        isOver ? 'text-blue-700' : 'text-gray-600'
      }`}>
        {isOver ? '🎯 放開以建立組合' : '拖曳司機和公車到這裡'}
      </p>
      
      <p className="text-xs text-gray-500 mb-4">
        需要一位司機和一輛公車
      </p>

      {/* 顯示已拖曳的項目 */}
      <div className="space-y-3 relative z-10">
        {droppedItems.driver && (
          <div className="flex items-center justify-center space-x-2 bg-blue-100 rounded-lg p-2 animate-fadeIn">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-medium">司</span>
            </div>
            <span className="text-sm font-medium text-blue-800">{droppedItems.driver.name}</span>
          </div>
        )}
        
        {droppedItems.bus && (
          <div className="flex items-center justify-center space-x-2 bg-green-100 rounded-lg p-2 animate-fadeIn">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-medium">車</span>
            </div>
            <span className="text-sm font-medium text-green-800">{droppedItems.bus.plateNumber}</span>
          </div>
        )}
        
        {!droppedItems.driver && !droppedItems.bus && (
          <div className="flex items-center justify-center space-x-4 text-gray-400">
            <div className="flex items-center space-x-1">
              <div className={`w-8 h-8 border-2 border-dashed rounded-full flex items-center justify-center transition-all ${
                isOver ? 'border-blue-400 text-blue-500' : 'border-gray-300'
              }`}>
                <span className="text-xs font-medium">司</span>
              </div>
              <span className="text-xs">司機</span>
            </div>
            <span className="text-lg font-bold">+</span>
            <div className="flex items-center space-x-1">
              <div className={`w-8 h-8 border-2 border-dashed rounded-full flex items-center justify-center transition-all ${
                isOver ? 'border-blue-400 text-blue-500' : 'border-gray-300'
              }`}>
                <span className="text-xs font-medium">車</span>
              </div>
              <span className="text-xs">公車</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}