import { useState, useCallback } from 'react'
import { MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon } from '@heroicons/react/24/outline'

interface TimeAxisControlProps {
  startHour: number
  endHour: number
  intervalMinutes: number
  onTimeRangeChange: (startHour: number, endHour: number) => void
  onIntervalChange: (intervalMinutes: number) => void
  className?: string
}

export default function TimeAxisControl({
  startHour,
  endHour,
  intervalMinutes,
  onTimeRangeChange,
  onIntervalChange,
  className = ''
}: TimeAxisControlProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // 預設的時間範圍選項
  const timeRangePresets = [
    { label: '全天 (0-24)', start: 0, end: 24 },
    { label: '營運時間 (6-22)', start: 6, end: 22 },
    { label: '白班 (6-18)', start: 6, end: 18 },
    { label: '晚班 (14-22)', start: 14, end: 22 },
    { label: '夜班 (22-6)', start: 22, end: 30 } // 30 表示隔天6點
  ]

  // 時間間隔選項
  const intervalOptions = [
    { label: '15分鐘', value: 15 },
    { label: '30分鐘', value: 30 },
    { label: '1小時', value: 60 },
    { label: '2小時', value: 120 }
  ]

  // 縮放功能
  const zoomIn = useCallback(() => {
    if (intervalMinutes > 15) {
      const newInterval = Math.max(15, intervalMinutes / 2)
      onIntervalChange(newInterval)
    }
  }, [intervalMinutes, onIntervalChange])

  const zoomOut = useCallback(() => {
    if (intervalMinutes < 120) {
      const newInterval = Math.min(120, intervalMinutes * 2)
      onIntervalChange(newInterval)
    }
  }, [intervalMinutes, onIntervalChange])

  // 擴展時間範圍
  const expandTimeRange = useCallback((direction: 'start' | 'end', hours: number) => {
    if (direction === 'start') {
      const newStart = Math.max(0, startHour - hours)
      onTimeRangeChange(newStart, endHour)
    } else {
      const newEnd = Math.min(24, endHour + hours)
      onTimeRangeChange(startHour, newEnd)
    }
  }, [startHour, endHour, onTimeRangeChange])

  const formatTimeRange = () => {
    const formatHour = (hour: number) => {
      if (hour >= 24) {
        return `${hour - 24}:00+1`
      }
      return `${hour}:00`
    }
    return `${formatHour(startHour)} - ${formatHour(endHour)}`
  }

  const getCurrentIntervalLabel = () => {
    const option = intervalOptions.find(opt => opt.value === intervalMinutes)
    return option?.label || `${intervalMinutes}分鐘`
  }

  return (
    <div className={`flex items-center space-x-4 ${className}`}>
      {/* 時間範圍顯示 */}
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-600">時間範圍:</span>
        <span className="text-sm font-medium text-gray-900">
          {formatTimeRange()}
        </span>
      </div>

      {/* 縮放控制 */}
      <div className="flex items-center space-x-1">
        <span className="text-sm text-gray-600">間隔:</span>
        <button
          onClick={zoomOut}
          disabled={intervalMinutes >= 120}
          className="p-1 text-gray-600 hover:text-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed"
          title="縮小 (增加間隔)"
        >
          <MagnifyingGlassMinusIcon className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-gray-900 min-w-16 text-center">
          {getCurrentIntervalLabel()}
        </span>
        <button
          onClick={zoomIn}
          disabled={intervalMinutes <= 15}
          className="p-1 text-gray-600 hover:text-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed"
          title="放大 (減少間隔)"
        >
          <MagnifyingGlassPlusIcon className="w-4 h-4" />
        </button>
      </div>

      {/* 時間範圍調整 */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => expandTimeRange('start', 2)}
          disabled={startHour <= 0}
          className="px-2 py-1 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded disabled:text-gray-400 disabled:cursor-not-allowed"
          title="向前擴展2小時"
        >
          ←2h
        </button>
        <button
          onClick={() => expandTimeRange('end', 2)}
          disabled={endHour >= 24}
          className="px-2 py-1 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded disabled:text-gray-400 disabled:cursor-not-allowed"
          title="向後擴展2小時"
        >
          2h→
        </button>
      </div>

      {/* 更多選項 */}
      <div className="relative">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
        >
          更多選項
        </button>

        {isExpanded && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsExpanded(false)}
            />
            
            {/* Options dropdown */}
            <div className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-4 min-w-64">
              {/* 時間範圍預設 */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">時間範圍預設</h4>
                <div className="space-y-1">
                  {timeRangePresets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        onTimeRangeChange(preset.start, preset.end)
                        setIsExpanded(false)
                      }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                        startHour === preset.start && endHour === preset.end
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 時間間隔選項 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">時間間隔</h4>
                <div className="space-y-1">
                  {intervalOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        onIntervalChange(option.value)
                        setIsExpanded(false)
                      }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                        intervalMinutes === option.value
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}