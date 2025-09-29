import { useMemo, useCallback } from 'react'
import { useAppStore } from '../stores'
import { Driver, Bus, Schedule } from '../types'

export interface SchedulingViewData {
  resources: (Driver | Bus)[]
  availableResources: (Driver | Bus)[]
  schedules: Schedule[]
  resourceType: 'driver' | 'bus'
}

export function useSchedulingView() {
  const { 
    drivers, 
    buses, 
    schedules,
    viewMode, 
    selectedDate,
    setViewMode 
  } = useAppStore()

  // 根據檢視模式決定顯示的資源
  const currentResources = useMemo(() => {
    return viewMode === 'driver' ? drivers : buses
  }, [viewMode, drivers, buses])

  // 過濾可用的資源
  const availableResources = useMemo(() => {
    return currentResources.filter(resource => 
      resource.status === 'AVAILABLE'
    )
  }, [currentResources])

  // 根據選定日期過濾排班資料
  const currentSchedules = useMemo(() => {
    const selectedDateStr = selectedDate.toISOString().split('T')[0]
    return schedules.filter(schedule => {
      const scheduleDateStr = new Date(schedule.date).toISOString().split('T')[0]
      return scheduleDateStr === selectedDateStr
    })
  }, [schedules, selectedDate])

  // 根據檢視模式組織排班資料
  const organizedSchedules = useMemo(() => {
    const resourceScheduleMap = new Map<string, Schedule[]>()
    
    currentSchedules.forEach(schedule => {
      const resourceId = viewMode === 'driver' ? schedule.driverId : schedule.busId
      if (!resourceScheduleMap.has(resourceId)) {
        resourceScheduleMap.set(resourceId, [])
      }
      resourceScheduleMap.get(resourceId)!.push(schedule)
    })
    
    return resourceScheduleMap
  }, [currentSchedules, viewMode])

  // 檢視模式切換處理
  const handleViewModeChange = useCallback((mode: 'driver' | 'bus') => {
    setViewMode(mode)
    
    // 可以在這裡添加額外的邏輯，比如重新載入資料
    console.log(`切換到${mode === 'driver' ? '司機' : '公車'}檢視模式`)
  }, [setViewMode])

  // 獲取特定資源的排班資料
  const getResourceSchedules = useCallback((resourceId: string): Schedule[] => {
    return organizedSchedules.get(resourceId) || []
  }, [organizedSchedules])

  // 檢查資源是否有衝突
  const hasResourceConflict = useCallback((resourceId: string): boolean => {
    const resourceSchedules = getResourceSchedules(resourceId)
    
    // 檢查時間重疊
    for (let i = 0; i < resourceSchedules.length; i++) {
      for (let j = i + 1; j < resourceSchedules.length; j++) {
        const schedule1 = resourceSchedules[i]
        const schedule2 = resourceSchedules[j]
        
        const start1 = new Date(schedule1.startTime).getTime()
        const end1 = new Date(schedule1.endTime).getTime()
        const start2 = new Date(schedule2.startTime).getTime()
        const end2 = new Date(schedule2.endTime).getTime()
        
        // 檢查時間重疊
        if (start1 < end2 && start2 < end1) {
          return true
        }
      }
    }
    
    return false
  }, [getResourceSchedules])

  // 獲取資源統計資訊
  const getResourceStats = useCallback(() => {
    const totalResources = currentResources.length
    const availableCount = availableResources.length
    const scheduledCount = currentSchedules.length
    const conflictCount = currentResources.filter(resource => 
      hasResourceConflict(resource.id)
    ).length
    
    return {
      total: totalResources,
      available: availableCount,
      scheduled: scheduledCount,
      conflicts: conflictCount
    }
  }, [currentResources, availableResources, currentSchedules, hasResourceConflict])

  return {
    // 資料
    resources: currentResources,
    availableResources,
    schedules: currentSchedules,
    organizedSchedules,
    resourceType: viewMode,
    
    // 方法
    handleViewModeChange,
    getResourceSchedules,
    hasResourceConflict,
    getResourceStats,
    
    // 狀態
    viewMode,
    selectedDate
  }
}