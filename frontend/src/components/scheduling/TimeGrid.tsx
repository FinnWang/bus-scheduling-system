import { useMemo } from 'react'

interface TimeSlot {
  time: string
  minutes: number
  isHour: boolean
  isHalfHour: boolean
  displayTime: string
}

interface TimeGridProps {
  startHour?: number
  endHour?: number
  intervalMinutes?: number
  className?: string
  showMinorTicks?: boolean
  resourceCount?: number
}

export default function TimeGrid({ 
  startHour = 6, 
  endHour = 22, 
  intervalMinutes = 30,
  className = '',
  showMinorTicks = true,
  resourceCount = 0
}: TimeGridProps) {
  const timeSlots = useMemo(() => {
    const slots: TimeSlot[] = []
    const totalMinutes = (endHour - startHour) * 60
    const slotsCount = totalMinutes / intervalMinutes
    
    for (let i = 0; i <= slotsCount; i++) {
      const minutes = startHour * 60 + i * intervalMinutes
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      const timeString = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
      
      // 決定顯示格式
      let displayTime = ''
      if (mins === 0) {
        displayTime = `${hours}:00`
      } else if (mins === 30 && showMinorTicks) {
        displayTime = `:30`
      }
      
      slots.push({
        time: timeString,
        minutes: minutes,
        isHour: mins === 0,
        isHalfHour: mins === 30,
        displayTime
      })
    }
    
    return slots
  }, [startHour, endHour, intervalMinutes, showMinorTicks])

  const gridColumns = timeSlots.length - 1 // 減1因為最後一個是結束時間標記
  const resourceRowHeight = 60 // 每個資源行的高度

  return (
    <div className={`relative bg-white ${className}`}>
      {/* Time labels header */}
      <div 
        className="sticky top-0 z-10 grid border-b-2 border-gray-300 bg-gray-50 shadow-sm"
        style={{ 
          gridTemplateColumns: `120px repeat(${gridColumns}, minmax(60px, 1fr))` 
        }}
      >
        <div className="px-3 py-4 text-sm font-semibold text-gray-700 border-r-2 border-gray-300 bg-gray-100">
          <div className="flex items-center justify-center">
            時間軸
          </div>
        </div>
        {timeSlots.slice(0, -1).map((slot, index) => (
          <div 
            key={slot.time}
            className={`px-2 py-4 text-center border-r border-gray-200 relative ${
              slot.isHour ? 'bg-gray-50' : 'bg-white'
            }`}
          >
            <div className={`text-xs font-medium ${
              slot.isHour ? 'text-gray-900' : 'text-gray-600'
            }`}>
              {slot.displayTime}
            </div>
            {slot.isHour && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-400"></div>
            )}
          </div>
        ))}
      </div>

      {/* Time grid lines - 垂直線 */}
      <div 
        className="absolute inset-0 top-16 pointer-events-none z-0"
        style={{ 
          gridTemplateColumns: `120px repeat(${gridColumns}, minmax(60px, 1fr))`,
          height: `${resourceCount * resourceRowHeight}px`
        }}
      >
        <div className="grid h-full" style={{ gridTemplateColumns: `inherit` }}>
          <div className="border-r-2 border-gray-300"></div>
          {timeSlots.slice(0, -1).map((slot, index) => (
            <div 
              key={`line-${slot.time}`}
              className={`border-r ${
                slot.isHour 
                  ? 'border-gray-300' 
                  : slot.isHalfHour 
                    ? 'border-gray-200' 
                    : 'border-gray-100'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 水平網格線 - 資源分隔線 */}
      {resourceCount > 0 && (
        <div className="absolute left-0 right-0 top-16 pointer-events-none z-0">
          {Array.from({ length: resourceCount + 1 }, (_, index) => (
            <div
              key={`horizontal-line-${index}`}
              className={`absolute left-0 right-0 ${
                index === 0 ? 'border-t-2 border-gray-300' : 'border-t border-gray-200'
              }`}
              style={{ top: `${index * resourceRowHeight}px` }}
            />
          ))}
        </div>
      )}

      {/* 時間刻度標記 */}
      <div className="absolute left-0 top-16 w-full pointer-events-none z-5">
        <div 
          className="grid h-2"
          style={{ 
            gridTemplateColumns: `120px repeat(${gridColumns}, minmax(60px, 1fr))` 
          }}
        >
          <div></div>
          {timeSlots.slice(0, -1).map((slot, index) => (
            <div 
              key={`tick-${slot.time}`}
              className="relative"
            >
              {slot.isHour && (
                <div className="absolute top-0 left-0 w-0.5 h-2 bg-gray-500"></div>
              )}
              {slot.isHalfHour && showMinorTicks && (
                <div className="absolute top-0 left-0 w-0.5 h-1 bg-gray-400"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}