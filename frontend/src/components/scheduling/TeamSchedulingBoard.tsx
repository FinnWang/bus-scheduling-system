import { useState, useCallback, useMemo } from 'react'
import { useAppStore } from '../../stores'
import { trpc } from '../../utils/trpc'
import TimeGrid from './TimeGrid'
import ViewModeToggle from './ViewModeToggle'
import TimeRangeControl, { ViewType } from './TimeRangeControl'
import TimeAxisControl from './TimeAxisControl'
import TimeSlotDropZone from './TimeSlotDropZone'
import ScheduleCreationModal from './ScheduleCreationModal'
import DraggableTeam from '../draggable/DraggableTeam'
import { Schedule, DriverBusTeam } from '../../types'
import { DragItem } from '../../contexts/DragContext'
import { validateScheduleConflicts, createScheduleFromDrop } from '../../utils/scheduleValidation'
import { useToast } from '../ui/Toast'
import { UserGroupIcon } from '@heroicons/react/24/outline'

interface TeamSchedulingBoardProps {
  className?: string
}

export default function TeamSchedulingBoard({ className = '' }: TeamSchedulingBoardProps) {
  const { selectedDate, setSelectedDate, schedules, setSchedules } = useAppStore()
  
  // 獲取司機-公車組合資料
  const { data: drivers = [] } = trpc.drivers.list.useQuery({})
  const teams = useMemo(() => {
    return drivers.flatMap(driver => 
      driver.driverBusTeams?.map(team => ({
        ...team,
        driver,
      })) || []
    ).filter(team => team.isActive) // 只顯示啟用的組合
    .sort((a, b) => {
      // 按優先級排序，然後按名稱排序
      if (a.priority !== b.priority) {
        return a.priority - b.priority
      }
      return a.name.localeCompare(b.name)
    })
  }, [drivers])
  
  const [selectedTeamId, setSelectedTeamId] = useState<string>()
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
  const [pendingTeamId, setPendingTeamId] = useState<string>()
  
  const { showSuccess, showError, showWarning, showInfo, ToastContainer } = useToast()

  // 輔助函數：檢查組合是否可用
  const isTeamAvailable = useCallback((team: any) => {
    const driverAvailable = team.driver?.status?.toUpperCase() === 'AVAILABLE'
    const busAvailable = team.bus?.status?.toUpperCase() === 'AVAILABLE'
    return driverAvailable && busAvailable
  }, [])

  // 輔助函數：獲取司機狀態顏色
  const getDriverStatusColor = useCallback((status?: string) => {
    if (!status) return 'bg-gray-400'
    switch (status.toUpperCase()) {
      case 'AVAILABLE':
        return 'bg-green-500'
      case 'ON_LEAVE':
      case 'ON-LEAVE':
        return 'bg-yellow-500'
      case 'UNAVAILABLE':
        return 'bg-red-500'
      default:
        return 'bg-gray-400'
    }
  }, [])

  // 輔助函數：獲取公車狀態顏色
  const getBusStatusColor = useCallback((status?: string) => {
    if (!status) return 'bg-gray-400'
    switch (status.toUpperCase()) {
      case 'AVAILABLE':
        return 'bg-green-500'
      case 'MAINTENANCE':
        return 'bg-orange-500'
      case 'UNAVAILABLE':
        return 'bg-red-500'
      default:
        return 'bg-gray-400'
    }
  }, [])

  // 輔助函數：獲取組合不可用原因
  const getTeamUnavailableReason = useCallback((team: any) => {
    const driverAvailable = team.driver?.status?.toUpperCase() === 'AVAILABLE'
    const busAvailable = team.bus?.status?.toUpperCase() === 'AVAILABLE'
    
    if (!driverAvailable && !busAvailable) {
      return `司機${getStatusText(team.driver?.status)}，公車${getStatusText(team.bus?.status)}`
    } else if (!driverAvailable) {
      return `司機${getStatusText(team.driver?.status)}`
    } else if (!busAvailable) {
      return `公車${getStatusText(team.bus?.status)}`
    }
    return '未知原因'
  }, [])

  // 狀態文字轉換
  const getStatusText = useCallback((status?: string) => {
    if (!status) return '未知狀態'
    switch (status.toUpperCase()) {
      case 'AVAILABLE':
        return '可用'
      case 'ON_LEAVE':
      case 'ON-LEAVE':
        return '休假中'
      case 'UNAVAILABLE':
        return '不可用'
      case 'MAINTENANCE':
        return '維修中'
      default:
        return status
    }
  }, [])

  const handleTeamSelect = useCallback((team: DriverBusTeam) => {
    setSelectedTeamId(team.id)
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
    console.log('處理組合拖曳放置:', { dragItem, timeSlot })
    
    // 檢查是否為組合拖曳
    if (dragItem.type !== 'driver-bus-team') {
      showError('操作錯誤', '請拖曳司機-公車組合到時間槽進行排班')
      return
    }

    const team = dragItem.data as any
    
    // 再次檢查組合可用性（防止狀態變更）
    if (!isTeamAvailable(team)) {
      showError('組合不可用', getTeamUnavailableReason(team))
      return
    }
    
    // 驗證排班衝突
    const validation = validateScheduleConflicts(
      dragItem,
      timeSlot,
      pendingTeamId || '',
      schedules
    )
    
    // 顯示警告訊息（但不阻止操作）
    if (validation.warnings.length > 0) {
      validation.warnings.forEach(warning => {
        showWarning('注意', warning)
      })
    }
    
    // 如果有衝突，阻止操作並顯示具體原因
    if (!validation.isValid) {
      validation.conflicts.forEach(conflict => {
        showError('排班衝突', conflict.message)
      })
      return
    }
    
    // 顯示成功提示並開啟建立模態框
    showInfo('建立排班', `正在為組合 ${team.name} 建立排班...`)
    setPendingDragItem(dragItem)
    setPendingTimeSlot(timeSlot)
    setIsCreationModalOpen(true)
  }, [schedules, pendingTeamId, showWarning, showError, showInfo, isTeamAvailable, getTeamUnavailableReason])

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
      showSuccess('排班建立成功', '新的組合排班已成功建立')
      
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
    setPendingTeamId(undefined)
  }, [createSchedule])

  // 處理模態框關閉
  const handleModalClose = useCallback(() => {
    setIsCreationModalOpen(false)
    setPendingDragItem(null)
    setPendingTimeSlot(null)
    setPendingTeamId(undefined)
  }, [])

  // 統計資料
  const stats = useMemo(() => {
    const availableTeams = teams.filter(isTeamAvailable)
    return {
      total: teams.length,
      available: availableTeams.length,
      unavailable: teams.length - availableTeams.length,
      primary: teams.filter(t => t.priority === 1).length,
      backup: teams.filter(t => t.priority > 1).length,
      scheduled: 0 // TODO: 計算已排班的組合數量
    }
  }, [teams, isTeamAvailable])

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
            <h2 className="text-lg font-semibold text-gray-900">組合排班板</h2>
            <p className="text-sm text-gray-600 mt-1">基於司機-公車組合進行排班</p>
          </div>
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
        {/* Team list sidebar */}
        <div className="w-80 border-r border-gray-200 bg-gray-50 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900">
                組合列表 ({teams.length})
              </h3>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-600">{stats.available} 可用</span>
              </div>
            </div>
            <div className="space-y-2">
              {teams.map((team) => (
                <div key={team.id} className={!isTeamAvailable(team) ? 'pointer-events-none' : ''}>
                  <DraggableTeam team={team}>
                  <div 
                    className={`
                      bg-white border rounded-lg p-3 cursor-grab active:cursor-grabbing
                      hover:border-purple-300 transition-all duration-200
                      ${selectedTeamId === team.id ? 'border-purple-500 bg-purple-50 shadow-md' : 'border-gray-200'}
                      ${!isTeamAvailable(team) ? 'opacity-60 cursor-not-allowed' : ''}
                    `}
                    onClick={() => handleTeamSelect(team)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={`
                          w-6 h-6 rounded-full flex items-center justify-center
                          ${isTeamAvailable(team) ? 'bg-purple-100' : 'bg-gray-100'}
                        `}>
                          <UserGroupIcon className={`
                            w-4 h-4 
                            ${isTeamAvailable(team) ? 'text-purple-600' : 'text-gray-400'}
                          `} />
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {team.name}
                        </span>
                        {!isTeamAvailable(team) && (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
                            不可用
                          </span>
                        )}
                      </div>
                      <span className={`
                        inline-flex px-2 py-0.5 rounded-full text-xs font-medium
                        ${team.priority === 1 ? 'bg-green-100 text-green-700' : 
                          team.priority === 2 ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-red-100 text-red-700'}
                      `}>
                        {team.priority === 1 ? '主要' : team.priority === 2 ? '備用' : '後備'}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-1">
                        <div className={`
                          w-3 h-3 rounded-full
                          ${getDriverStatusColor(team.driver?.status)}
                        `}></div>
                        <span className={
                          team.driver?.status?.toUpperCase() === 'AVAILABLE' 
                            ? 'text-gray-700' 
                            : 'text-red-600'
                        }>
                          {team.driver?.name}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className={`
                          w-3 h-3 rounded-full
                          ${getBusStatusColor(team.bus?.status)}
                        `}></div>
                        <span className={
                          team.bus?.status?.toUpperCase() === 'AVAILABLE' 
                            ? 'text-gray-700' 
                            : 'text-red-600'
                        }>
                          {team.bus?.plateNumber}
                        </span>
                      </div>
                    </div>
                    
                    {/* 狀態詳情 */}
                    {!isTeamAvailable(team) && (
                      <div className="mt-2 text-xs text-red-600 bg-red-50 rounded px-2 py-1">
                        {getTeamUnavailableReason(team)}
                      </div>
                    )}
                  </div>
                  </DraggableTeam>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Scheduling grid */}
        <div className="flex-1 relative overflow-auto">
          <div className="flex">
            {/* Team names column */}
            <div className="w-32 flex-shrink-0 bg-gray-50 border-r-2 border-gray-300">
              <div className="sticky top-0 z-10 px-3 py-4 text-sm font-semibold text-gray-700 border-b-2 border-gray-300 bg-gray-100">
                組合名稱
              </div>
              {teams.map((team, index) => (
                <div
                  key={team.id}
                  className={`
                    px-3 py-4 text-sm border-b border-gray-200 bg-gray-50
                    hover:bg-gray-100 transition-colors cursor-pointer
                    ${selectedTeamId === team.id ? 'bg-purple-100 border-purple-200' : ''}
                  `}
                  style={{ height: '60px' }}
                  onClick={() => handleTeamSelect(team)}
                >
                  <div className="flex flex-col justify-center h-full">
                    <div className="font-medium text-gray-900 truncate">
                      {team.name}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {team.driver?.name} + {team.bus?.plateNumber}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Time grid and schedule area */}
            <div className="flex-1 relative">
              <TimeGrid 
                startHour={timeRange.startHour}
                endHour={timeRange.endHour}
                intervalMinutes={intervalMinutes}
                showMinorTicks={intervalMinutes <= 60}
                resourceCount={teams.length}
                className="w-full"
              />
              
              {/* Schedule items area with drop zones */}
              <div className="absolute left-0 right-0 top-16 z-10">
                {teams.map((team, teamIndex) => (
                  <div
                    key={team.id}
                    className="relative"
                    style={{ 
                      height: '60px',
                      top: `${teamIndex * 60}px`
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
                          key={`${team.id}-${timeSlot.startTime}-${timeSlot.endTime}`}
                          resourceId={team.id}
                          resourceType="driver" // 組合包含司機和公車
                          timeSlot={timeSlot}
                          onDrop={(dragItem, slot) => {
                            setPendingTeamId(team.id)
                            handleDrop(dragItem, slot)
                          }}
                          className="border-r border-gray-100 hover:bg-purple-50 hover:bg-opacity-30 transition-colors"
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
              總共 {stats.total} 個組合
            </span>
            <span className="text-green-600">
              可用: {stats.available}
            </span>
            {stats.unavailable > 0 && (
              <span className="text-red-600">
                不可用: {stats.unavailable}
              </span>
            )}
            <span className="text-blue-600">
              主要: {stats.primary}
            </span>
            <span className="text-yellow-600">
              備用: {stats.backup}
            </span>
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
        resourceId={pendingTeamId}
        resourceType="driver"
      />

      {/* Toast 通知 */}
      <ToastContainer />
    </div>
  )
}