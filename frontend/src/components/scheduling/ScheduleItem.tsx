import { useMemo } from 'react'
import { Schedule } from '../../types'
import { 
  getScheduleColorClasses, 
  getShiftTypeIcon, 
  getStatusIcon, 
  getStatusLabel 
} from '../../utils/scheduleColors'

interface ScheduleItemProps {
  schedule: Schedule
  startHour: number
  intervalMinutes: number
  onEdit?: (schedule: Schedule) => void
  onDelete?: (scheduleId: string) => void
  className?: string
  isConflicted?: boolean
  colorBy?: 'status' | 'shiftType'
  showDetails?: boolean
}

export default function ScheduleItem({
  schedule,
  startHour,
  intervalMinutes,
  onEdit,
  onDelete,
  className = '',
  isConflicted = false,
  colorBy = 'shiftType',
  showDetails = true
}: ScheduleItemProps) {
  // 計算排班項目在時間軸上的位置和寬度
  const { left, width } = useMemo(() => {
    const startTime = new Date(schedule.startTime)
    const endTime = new Date(schedule.endTime)
    
    const startMinutes = startTime.getHours() * 60 + startTime.getMinutes()
    const endMinutes = endTime.getHours() * 60 + endTime.getMinutes()
    const baseMinutes = startHour * 60
    
    const leftOffset = (startMinutes - baseMinutes) / intervalMinutes
    const duration = (endMinutes - startMinutes) / intervalMinutes
    
    return {
      left: `${leftOffset * 100 / ((22 - startHour) * 60 / intervalMinutes)}%`,
      width: `${duration * 100 / ((22 - startHour) * 60 / intervalMinutes)}%`
    }
  }, [schedule.startTime, schedule.endTime, startHour, intervalMinutes])

  const formatTime = (dateTime: Date) => {
    return new Date(dateTime).toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  }

  const colorClasses = getScheduleColorClasses(schedule, isConflicted, colorBy)

  return (
    <div
      className={`absolute top-1 bottom-1 rounded-md border-2 shadow-sm cursor-pointer transition-all hover:shadow-md hover:scale-105 ${colorClasses} ${className}`}
      style={{ left, width, minWidth: '80px' }}
      onClick={() => onEdit?.(schedule)}
      title={`${schedule.driver?.name} - ${schedule.bus?.plateNumber} | ${formatTime(schedule.startTime)} - ${formatTime(schedule.endTime)}`}
    >
      <div className="h-full flex flex-col justify-center px-2 py-1 text-xs">
        {/* 班次圖標和名稱 */}
        <div className="flex items-center space-x-1 mb-1">
          <span className="text-sm">
            {getShiftTypeIcon(schedule.shift?.shiftType)}
          </span>
          <span className="font-medium truncate">
            {schedule.shift?.name || '未指定班次'}
          </span>
        </div>
        
        {showDetails && (
          <>
            {/* 司機和公車資訊 */}
            <div className="space-y-0.5">
              <div className="flex items-center space-x-1">
                <span className="text-xs opacity-90">👤</span>
                <span className="truncate">
                  {schedule.driver?.name || '未指定司機'}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-xs opacity-90">🚌</span>
                <span className="truncate">
                  {schedule.bus?.plateNumber || '未指定公車'}
                </span>
              </div>
            </div>
            
            {/* 時間範圍 */}
            <div className="mt-1 text-xs opacity-90">
              {formatTime(schedule.startTime)} - {formatTime(schedule.endTime)}
            </div>
          </>
        )}
        
        {/* 狀態指示器 */}
        {schedule.status !== 'scheduled' && (
          <div className="mt-1">
            <span className="inline-flex items-center space-x-1 px-1 py-0.5 text-xs bg-white bg-opacity-20 rounded">
              <span>{getStatusIcon(schedule.status)}</span>
              <span>{getStatusLabel(schedule.status)}</span>
            </span>
          </div>
        )}
        
        {/* 衝突警告 */}
        {isConflicted && (
          <div className="absolute top-0 right-0 -mt-1 -mr-1">
            <span className="inline-block w-3 h-3 bg-yellow-400 border border-white rounded-full text-xs flex items-center justify-center">
              ⚠
            </span>
          </div>
        )}
      </div>
      
      {/* 右鍵選單觸發區域 */}
      <div
        className="absolute top-0 right-0 w-6 h-6 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
        onClick={(e) => {
          e.stopPropagation()
          // 這裡可以觸發右鍵選單
        }}
      >
        <span className="text-xs">⋮</span>
      </div>
    </div>
  )
}