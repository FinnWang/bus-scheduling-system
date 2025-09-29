import { useState, useCallback, useMemo } from 'react'
import { useAppStore } from '../../stores'
import { useSchedulingView } from '../../hooks/useSchedulingView'
import { trpc } from '../../utils/trpc'
import TimeGrid from './TimeGrid'
import ResourceList from './ResourceList'
import ViewModeToggle from './ViewModeToggle'
import TimeRangeControl, { ViewType } from './TimeRangeControl'
import TimeAxisControl from './TimeAxisControl'
import TimeSlotDropZone from './TimeSlotDropZone'
import ScheduleCreationModal from './ScheduleCreationModal'
import { Driver, Bus, Schedule } from '../../types'
import { DragItem } from '../../contexts/DragContext'
import { validateScheduleConflicts, createScheduleFromDrop } from '../../utils/scheduleValidation'
import { useToast } from '../ui/Toast'

interface SchedulingBoardProps {
  className?: string
}

export default function SchedulingBoard({ className = '' }: SchedulingBoardProps) {
  const { selectedDate, setSelectedDate, schedules, setSchedules } = useAppStore()
  
  // 獲取司機-公車組合資料
  const { data: drivers = [] } = trpc.drivers.list.useQuery({})
  const teams = drivers.flatMap(driver => 
    driver.driverBusTeams?.map(team => ({
      ...team,
      driver,
    })) || []
  ).filter(team => team.isActive) // 只顯示啟用的組合
  
  const {
    resources: currentResources,
    availableResources,
    resourceType: viewMode,
    handleViewModeChange,
    getResourceStats
  } = useSchedulingView()
  
  const [selectedResourceId, setSelectedResourceId] = useState<string>()
  const [viewType, setViewType] = useState<ViewType>('day')
  const [timeRange, setTimeRange] = useState({ startHour: 6, endHour: 22 })
  const [intervalMinutes, setIntervalMinutes] = useState(30)
  
  // 排班建立模態框狀態
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false)
  const [pendingDragItem, setPendingDragItem] = useState<DragItem | null>(null)
  const [pendingTimeSlot, setPendingTimeSlot] = useState<{
    startTime: string
    endTime: string
    date: Date
  } | null>(null)
  const [pendingResourceId, setPendingResourceId] = useState<string>()
  
  const { showSuccess, showError, showWarning, ToastContainer } = useToast()

  const handleResourceSelect = useCallback((resource: Driver | Bus) => {
    setSelectedResourceId(resource.id)
  }, [])

  const handleTimeRangeChange = useCallback((startHour: number, endHour: number) => {
    setTimeRange({ startHour, endHour })
  }, [])

  const handleIntervalChange = useCallback((minutes: number) => {
    setIntervalMinutes(minutes)
  }, [])

  // 生成時間槽
  const timeSlots = useMemo(() => {
    const slots = []
    const totalMinutes = (timeRange.endHour - timeRange.startHour) * 60
    const slotsCount = totalMinutes / intervalMinutes
    
    for (let i = 0; i < slotsCount; i++) {
      const startMinutes = timeRange.startHour * 60 + i * intervalMinutes
      const endMinutes = startMinutes + intervalMinutes
      
      const startHours = Math.floor(startMinutes / 60)
      const startMins = startMinutes % 60
      const endHours = Math.floor(endMinutes / 60)
      const endMins = endMinutes % 60
      
      slots.push({
        startTime: `${startHours.toString().padStart(2, '0')}:${startMins.toString().padStart(2, '0')}`,
        endTime: `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`,
        date: selectedDate
      })
    }
    
    return slots
  }, [timeRange, intervalMinutes, selectedDate])

  // 處理拖曳放置
  const handleDrop = useCallback(async (dragItem: DragItem, timeSlot: any) => {
    console.log('處理拖曳放置:', { dragItem, timeSlot })
    
    // 驗證排班衝突
    const validation = validateScheduleConflicts(
      dragItem,
      timeSlot,
      pendingResourceId || '',
      schedules
    )
    
    // 顯示警告訊息
    if (validation.warnings.length > 0) {
      validation.warnings.forEach(warning => {
        showWarning('排班警告', warning)
      })
    }
    
    // 如果有衝突，阻止操作
    if (!validation.isValid) {
      validation.conflicts.forEach(conflict => {
        showError('排班衝突', conflict.message)
      })
      return
    }
    
    // 嘗試建立完整的排班資料
    const scheduleData = createScheduleFromDrop(
      dragItem,
      timeSlot,
      pendingResourceId || '',
      viewMode
    )
    
    // 檢查是否需要額外資訊
    const needsMoreInfo = !scheduleData.driverId || !scheduleData.busId || !scheduleData.shiftId
    
    if (needsMoreInfo) {
      // 開啟模態框讓使用者補充資訊
      setPendingDragItem(dragItem)
      setPendingTimeSlot(timeSlot)
      setIsCreationModalOpen(true)
    } else {
      // 直接建立排班
      await createSchedule(scheduleData)
    }
  }, [schedules, viewMode, pendingResourceId, showWarning, showError])

  // 建立排班
  const createSchedule = useCallback(async (scheduleData: Partial<Schedule>) => {
    try {
      // 這裡應該調用 tRPC API 建立排班
      // 暫時模擬建立排班
      const newSchedule: Schedule = {
        id: Date.now().toString(),
        date: scheduleData.date!,
        driverId: scheduleData.driverId!,
        busId: scheduleData.busId!,
        shiftId: scheduleData.shiftId!,
        startTime: scheduleData.startTime!,
        endTime: scheduleData.endTime!,
        status: 'SCHEDULED',
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      setSchedules([...schedules, newSchedule])
      showSuccess('排班建立成功', '新的排班已成功建立')
      
    } catch (error) {
      console.error('建立排班失敗:', error)
      showError('建立排班失敗', '請稍後再試')
    }
  }, [schedules, setSchedules, showSuccess, showError])

  // 處理模態框確認
  const handleModalConfirm = useCallback((scheduleData: Partial<Schedule>) => {
    createSchedule(scheduleData)
    setIsCreationModalOpen(false)
    setPendingDragItem(null)
    setPendingTimeSlot(null)
    setPendingResourceId(undefined)
  }, [createSchedule])

  // 處理模態框關閉
  const handleModalClose = useCallback(() => {
    setIsCreationModalOpen(false)
    setPendingDragItem(null)
    setPendingTimeSlot(null)
    setPendingResourceId(undefined)
  }, [])

  const stats = getResourceStats()

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">排班板</h2>
          </div>
          
          {/* View mode toggle */}
          <ViewModeToggle
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
          />
        </div>

        {/* Time range control */}
        <TimeRangeControl
          selectedDate={selectedDate}
          viewType={viewType}
          onDateChange={setSelectedDate}
          onViewTypeChange={setViewType}
        />

        {/* Time axis control */}
        <TimeAxisControl
          startHour={timeRange.startHour}
          endHour={timeRange.endHour}
          intervalMinutes={intervalMinutes}
          onTimeRangeChange={handleTimeRangeChange}
          onIntervalChange={handleIntervalChange}
        />
      </div>

      {/* Main content */}
      <div className="flex h-[600px] overflow-hidden">
        {/* Scheduling grid with integrated resource list */}
        <div className="flex-1 relative overflow-auto">
          <div className="flex">
            {/* Resource list column */}
            <ResourceList
              resources={currentResources}
              resourceType={viewMode}
              onResourceSelect={handleResourceSelect}
              selectedResourceId={selectedResourceId}
              isSchedulingBoard={true}
              className="w-32 flex-shrink-0"
            />
            
            {/* Time grid and schedule area */}
            <div className="flex-1 relative">
              <TimeGrid 
                startHour={timeRange.startHour}
                endHour={timeRange.endHour}
                intervalMinutes={intervalMinutes}
                showMinorTicks={intervalMinutes <= 60}
                resourceCount={currentResources.length}
                className="w-full"
              />
              
              {/* Schedule items area with drop zones */}
              <div className="absolute left-0 right-0 top-16 z-10">
                {currentResources.map((resource, resourceIndex) => (
                  <div
                    key={resource.id}
                    className="relative"
                    style={{ 
                      height: '60px',
                      top: `${resourceIndex * 60}px`
                    }}
                  >
                    {/* Time slot drop zones */}
                    <div 
                      className="grid h-full"
                      style={{ 
                        gridTemplateColumns: `repeat(${timeSlots.length}, minmax(60px, 1fr))` 
                      }}
                    >
                      {timeSlots.map((timeSlot, slotIndex) => (
                        <TimeSlotDropZone
                          key={`${resource.id}-${timeSlot.startTime}-${timeSlot.endTime}`}
                          resourceId={resource.id}
                          resourceType={viewMode}
                          timeSlot={timeSlot}
                          onDrop={(dragItem, slot) => {
                            setPendingResourceId(resource.id)
                            handleDrop(dragItem, slot)
                          }}
                          className="border-r border-gray-100 hover:bg-blue-50 hover:bg-opacity-30 transition-colors"
                        >
                          {/* 現有的排班項目會在這裡顯示 */}
                          {/* Schedule items will be rendered here in future tasks */}
                        </TimeSlotDropZone>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer info */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center space-x-4">
            <span>
              顯示 {stats.total} 個{viewMode === 'driver' ? '司機' : '公車'}
            </span>
            <span className="text-green-600">
              可用: {stats.available}
            </span>
            <span className="text-blue-600">
              已排班: {stats.scheduled}
            </span>
            {stats.conflicts > 0 && (
              <span className="text-red-600">
                衝突: {stats.conflicts}
              </span>
            )}
          </div>
          <div>
            時間範圍: {timeRange.startHour.toString().padStart(2, '0')}:00 - {timeRange.endHour.toString().padStart(2, '0')}:00 ({intervalMinutes}分鐘間隔)
          </div>
        </div>
      </div>

      {/* 排班建立模態框 */}
      <ScheduleCreationModal
        isOpen={isCreationModalOpen}
        onClose={handleModalClose}
        onConfirm={handleModalConfirm}
        dragItem={pendingDragItem}
        timeSlot={pendingTimeSlot}
        resourceId={pendingResourceId}
        resourceType={viewMode}
      />

      {/* Toast 通知 */}
      <ToastContainer />
    </div>
  )
}