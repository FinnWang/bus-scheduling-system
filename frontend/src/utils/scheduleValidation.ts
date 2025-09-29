import { Schedule, Driver, Bus, Shift, Conflict } from '../types'
import { DragItem } from '../contexts/DragContext'

export interface ValidationResult {
  isValid: boolean
  conflicts: Conflict[]
  warnings: string[]
}

export interface TimeSlotData {
  startTime: string
  endTime: string
  date: Date
}

/**
 * 驗證排班是否有衝突
 */
export function validateScheduleConflicts(
  dragItem: DragItem,
  timeSlot: TimeSlotData,
  resourceId: string,
  existingSchedules: Schedule[]
): ValidationResult {
  const conflicts: Conflict[] = []
  const warnings: string[] = []

  // 建立時間範圍用於比較
  const newStartTime = new Date(`${timeSlot.date.toDateString()} ${timeSlot.startTime}`)
  const newEndTime = new Date(`${timeSlot.date.toDateString()} ${timeSlot.endTime}`)

  // 檢查司機時間衝突
  if (dragItem.type === 'driver' || dragItem.type === 'driver-bus-team') {
    const driverId = dragItem.type === 'driver' 
      ? (dragItem.data as Driver).id 
      : (dragItem.data as any).driverId

    const driverConflicts = existingSchedules.filter(schedule => {
      if (schedule.driverId !== driverId) return false
      
      const scheduleStart = new Date(schedule.startTime)
      const scheduleEnd = new Date(schedule.endTime)
      
      return isTimeOverlap(newStartTime, newEndTime, scheduleStart, scheduleEnd)
    })

    if (driverConflicts.length > 0) {
      conflicts.push({
        id: `driver-conflict-${Date.now()}`,
        type: 'driver_overlap',
        scheduleIds: driverConflicts.map(s => s.id),
        message: `司機在此時間段已有排班`,
        severity: 'error'
      })
    }
  }

  // 檢查公車時間衝突
  if (dragItem.type === 'bus' || dragItem.type === 'driver-bus-team') {
    const busId = dragItem.type === 'bus' 
      ? (dragItem.data as Bus).id 
      : (dragItem.data as any).busId

    const busConflicts = existingSchedules.filter(schedule => {
      if (schedule.busId !== busId) return false
      
      const scheduleStart = new Date(schedule.startTime)
      const scheduleEnd = new Date(schedule.endTime)
      
      return isTimeOverlap(newStartTime, newEndTime, scheduleStart, scheduleEnd)
    })

    if (busConflicts.length > 0) {
      conflicts.push({
        id: `bus-conflict-${Date.now()}`,
        type: 'bus_overlap',
        scheduleIds: busConflicts.map(s => s.id),
        message: `公車在此時間段已有排班`,
        severity: 'error'
      })
    }
  }

  // 檢查資源可用性
  const resourceAvailability = checkResourceAvailability(dragItem)
  if (!resourceAvailability.isAvailable) {
    conflicts.push({
      id: `resource-unavailable-${Date.now()}`,
      type: 'resource_unavailable',
      scheduleIds: [],
      message: resourceAvailability.reason,
      severity: 'error'
    })
  }

  // 檢查時間合理性
  const timeValidation = validateTimeSlot(timeSlot)
  if (!timeValidation.isValid) {
    warnings.push(...timeValidation.warnings)
  }

  return {
    isValid: conflicts.length === 0,
    conflicts,
    warnings
  }
}

/**
 * 檢查兩個時間範圍是否重疊
 */
function isTimeOverlap(
  start1: Date, 
  end1: Date, 
  start2: Date, 
  end2: Date
): boolean {
  return start1 < end2 && end1 > start2
}

/**
 * 檢查資源可用性
 */
function checkResourceAvailability(dragItem: DragItem): { isAvailable: boolean; reason: string } {
  switch (dragItem.type) {
    case 'driver':
      const driver = dragItem.data as Driver
      // 修正：支援大小寫狀態
      const driverStatus = driver.status.toUpperCase()
      if (driverStatus !== 'AVAILABLE') {
        return {
          isAvailable: false,
          reason: `司機 ${driver.name} 目前狀態為 ${getStatusText(driver.status)}`
        }
      }
      break
    
    case 'bus':
      const bus = dragItem.data as Bus
      // 修正：支援大小寫狀態
      const busStatus = bus.status.toUpperCase()
      if (busStatus !== 'AVAILABLE') {
        return {
          isAvailable: false,
          reason: `公車 ${bus.plateNumber} 目前狀態為 ${getStatusText(bus.status)}`
        }
      }
      break
    
    case 'driver-bus-team':
      const team = dragItem.data as any
      // 修正：支援大小寫狀態並提供更詳細的錯誤訊息
      if (team.driver?.status && team.driver.status.toUpperCase() !== 'AVAILABLE') {
        return {
          isAvailable: false,
          reason: `司機 ${team.driver?.name} 目前狀態為 ${getStatusText(team.driver.status)}`
        }
      }
      if (team.bus?.status && team.bus.status.toUpperCase() !== 'AVAILABLE') {
        return {
          isAvailable: false,
          reason: `公車 ${team.bus?.plateNumber} 目前狀態為 ${getStatusText(team.bus.status)}`
        }
      }
      break
  }

  return { isAvailable: true, reason: '' }
}

/**
 * 驗證時間槽的合理性
 */
function validateTimeSlot(timeSlot: TimeSlotData): { isValid: boolean; warnings: string[] } {
  const warnings: string[] = []
  
  const startTime = new Date(`${timeSlot.date.toDateString()} ${timeSlot.startTime}`)
  const endTime = new Date(`${timeSlot.date.toDateString()} ${timeSlot.endTime}`)
  
  // 檢查開始時間是否早於結束時間
  if (startTime >= endTime) {
    warnings.push('開始時間不能晚於或等於結束時間')
  }
  
  // 檢查時間長度是否合理（例如：不超過12小時）
  const durationHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)
  if (durationHours > 12) {
    warnings.push('排班時間過長，建議不超過12小時')
  }
  
  if (durationHours < 0.5) {
    warnings.push('排班時間過短，建議至少30分鐘')
  }
  
  // 檢查是否為過去時間
  const now = new Date()
  if (startTime < now) {
    warnings.push('不建議排班到過去的時間')
  }
  
  return {
    isValid: warnings.length === 0,
    warnings
  }
}

/**
 * 獲取狀態文字
 */
function getStatusText(status: string): string {
  const upperStatus = status.toUpperCase()
  switch (upperStatus) {
    case 'AVAILABLE':
      return '可用'
    case 'ON_LEAVE':
    case 'ON-LEAVE':
      return '休假'
    case 'UNAVAILABLE':
      return '不可用'
    case 'MAINTENANCE':
      return '維修中'
    default:
      return status
  }
}

/**
 * 建立排班資料
 */
export function createScheduleFromDrop(
  dragItem: DragItem,
  timeSlot: TimeSlotData,
  resourceId: string,
  resourceType: 'driver' | 'bus'
): Partial<Schedule> {
  const baseSchedule: Partial<Schedule> = {
    date: timeSlot.date,
    startTime: new Date(`${timeSlot.date.toDateString()} ${timeSlot.startTime}`),
    endTime: new Date(`${timeSlot.date.toDateString()} ${timeSlot.endTime}`),
    status: 'SCHEDULED'
  }

  switch (dragItem.type) {
    case 'driver':
      return {
        ...baseSchedule,
        driverId: (dragItem.data as Driver).id,
        // 需要用戶選擇公車和班次
      }
    
    case 'bus':
      return {
        ...baseSchedule,
        busId: (dragItem.data as Bus).id,
        // 需要用戶選擇司機和班次
      }
    
    case 'shift':
      const shift = dragItem.data as Shift
      return {
        ...baseSchedule,
        shiftId: shift.id,
        startTime: new Date(`${timeSlot.date.toDateString()} ${shift.startTime}`),
        endTime: new Date(`${timeSlot.date.toDateString()} ${shift.endTime}`),
        // 需要用戶選擇司機和公車
      }
    
    case 'driver-bus-team':
      const team = dragItem.data as any
      return {
        ...baseSchedule,
        driverId: team.driverId,
        busId: team.busId,
        // 需要用戶選擇班次
      }
    
    default:
      return baseSchedule
  }
}