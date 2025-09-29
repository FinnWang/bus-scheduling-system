import { useDraggable } from '@dnd-kit/core'
import { UserGroupIcon } from '@heroicons/react/24/outline'
import { DriverBusTeam } from '../../types'
import { DragItem } from '../../contexts/DragContext'

interface DraggableTeamProps {
  team: DriverBusTeam
  children?: React.ReactNode
}

export default function DraggableTeam({ team, children }: DraggableTeamProps) {
  const dragData: DragItem = {
    id: team.id,
    type: 'driver-bus-team',
    data: team,
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `team-${team.id}`,
    data: dragData,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  const priorityColors = {
    1: 'bg-green-100 text-green-700 border-green-200',
    2: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    3: 'bg-red-100 text-red-700 border-red-200',
  }

  const priorityNames = {
    1: '主要',
    2: '備用',
    3: '後備',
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
        ${!team.isActive ? 'opacity-60' : ''}
      `}
    >
      {children || (
        <div className="space-y-2">
          {/* 組合標題 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <UserGroupIcon className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm font-medium text-gray-900 truncate">
                {team.name}
              </span>
            </div>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
              priorityColors[team.priority as keyof typeof priorityColors] || priorityColors[3]
            }`}>
              {priorityNames[team.priority as keyof typeof priorityNames] || '其他'}
            </span>
          </div>
          
          {/* 司機和公車信息 */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">司</span>
              </div>
              <span>{team.driver?.name || '未知司機'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">車</span>
              </div>
              <span>{team.bus?.plateNumber || '未知公車'}</span>
            </div>
          </div>
          
          {/* 班別組信息 */}
          {team.driver?.shiftGroup && (
            <div className="flex items-center space-x-1">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: team.driver.shiftGroup.color }}
              ></div>
              <span className="text-xs text-gray-400">
                {team.driver.shiftGroup.name}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}