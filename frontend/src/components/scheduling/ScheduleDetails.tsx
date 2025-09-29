import { Schedule } from '../../types'
import { 
  getShiftTypeIcon, 
  getStatusIcon, 
  getStatusLabel, 
  getShiftTypeLabel 
} from '../../utils/scheduleColors'

interface ScheduleDetailsProps {
  schedule: Schedule
  onClose: () => void
  onEdit?: (schedule: Schedule) => void
  onDelete?: (scheduleId: string) => void
  className?: string
}

export default function ScheduleDetails({
  schedule,
  onClose,
  onEdit,
  onDelete,
  className = ''
}: ScheduleDetailsProps) {
  const formatTime = (dateTime: Date) => {
    return new Date(dateTime).toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  }

  const formatDate = (dateTime: Date) => {
    return new Date(dateTime).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
  }

  const calculateDuration = () => {
    const start = new Date(schedule.startTime)
    const end = new Date(schedule.endTime)
    const diffMs = end.getTime() - start.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
    
    if (diffHours > 0) {
      return `${diffHours}小時${diffMinutes > 0 ? ` ${diffMinutes}分鐘` : ''}`
    }
    return `${diffMinutes}分鐘`
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">
            {getShiftTypeIcon(schedule.shift?.shiftType)}
          </span>
          <h3 className="text-lg font-semibold text-gray-900">
            排班詳細資訊
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* 基本資訊 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* 班次資訊 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700 border-b border-gray-200 pb-1">
            班次資訊
          </h4>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">班次名稱:</span>
              <span className="text-sm font-medium">
                {schedule.shift?.name || '未指定班次'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">班次類型:</span>
              <span className="text-sm font-medium">
                {getShiftTypeLabel(schedule.shift?.shiftType)}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">標準時間:</span>
              <span className="text-sm font-medium">
                {schedule.shift?.startTime} - {schedule.shift?.endTime}
              </span>
            </div>
          </div>
        </div>

        {/* 狀態資訊 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700 border-b border-gray-200 pb-1">
            狀態資訊
          </h4>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">排班狀態:</span>
              <span className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-full text-sm">
                <span>{getStatusIcon(schedule.status)}</span>
                <span>{getStatusLabel(schedule.status)}</span>
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">排班日期:</span>
              <span className="text-sm font-medium">
                {formatDate(schedule.date)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 時間資訊 */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 border-b border-gray-200 pb-1 mb-3">
          時間資訊
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">開始時間</div>
            <div className="text-lg font-semibold text-gray-900">
              {formatTime(schedule.startTime)}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">結束時間</div>
            <div className="text-lg font-semibold text-gray-900">
              {formatTime(schedule.endTime)}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">工作時長</div>
            <div className="text-lg font-semibold text-gray-900">
              {calculateDuration()}
            </div>
          </div>
        </div>
      </div>

      {/* 資源資訊 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* 司機資訊 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700 border-b border-gray-200 pb-1">
            司機資訊
          </h4>
          {schedule.driver ? (
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-lg">👤</span>
                <span className="font-medium text-gray-900">
                  {schedule.driver.name}
                </span>
              </div>
              <div className="space-y-1 text-sm text-gray-600">
                <div>員工編號: {schedule.driver.employeeId}</div>
                <div>
                  駕照類型: {schedule.driver.licenseType === 'professional' ? '職業駕照' : '普通駕照'}
                </div>
                <div>
                  狀態: {schedule.driver.status === 'AVAILABLE' ? '可用' : 
                         schedule.driver.status === 'ON_LEAVE' ? '休假' : '不可用'}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-3 text-center text-gray-500">
              未指定司機
            </div>
          )}
        </div>

        {/* 公車資訊 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700 border-b border-gray-200 pb-1">
            公車資訊
          </h4>
          {schedule.bus ? (
            <div className="bg-green-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-lg">🚌</span>
                <span className="font-medium text-gray-900">
                  {schedule.bus.plateNumber}
                </span>
              </div>
              <div className="space-y-1 text-sm text-gray-600">
                <div>車型: {schedule.bus.model}</div>
                <div>座位數: {schedule.bus.seats} 人</div>
                <div>
                  狀態: {schedule.bus.status === 'AVAILABLE' ? '可用' : 
                         schedule.bus.status === 'MAINTENANCE' ? '維修中' : '不可用'}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-3 text-center text-gray-500">
              未指定公車
            </div>
          )}
        </div>
      </div>

      {/* 操作按鈕 */}
      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          關閉
        </button>
        {onEdit && (
          <button
            onClick={() => onEdit(schedule)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
          >
            編輯排班
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(schedule.id)}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 transition-colors"
          >
            刪除排班
          </button>
        )}
      </div>
    </div>
  )
}