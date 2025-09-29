// 司機資料模型
export interface Driver {
  id: string
  employeeId: string
  name: string
  licenseType: 'regular' | 'professional'
  status: 'AVAILABLE' | 'ON_LEAVE' | 'UNAVAILABLE'
  shiftGroupId?: string
  createdAt: string | Date
  updatedAt: string | Date
  
  // 關聯資料
  shiftGroup?: ShiftGroup
  driverBusTeams?: DriverBusTeam[]
}

// 公車資料模型
export interface Bus {
  id: string
  plateNumber: string
  model: string
  seats: number
  status: 'AVAILABLE' | 'MAINTENANCE' | 'UNAVAILABLE'
  createdAt: string | Date
  updatedAt: string | Date
  
  // 關聯資料
  driverBusTeams?: DriverBusTeam[]
}

// 班次資料模型
export interface Shift {
  id: string
  name: string
  startTime: string // HH:mm格式
  endTime: string   // HH:mm格式
  shiftType: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT'
  createdAt: string | Date
  updatedAt: string | Date
}

// 排班資料模型
export interface Schedule {
  id: string
  date: string | Date
  driverId: string
  busId: string
  shiftId: string
  startTime: string | Date
  endTime: string | Date
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  createdAt: string | Date
  updatedAt: string | Date
  
  // 關聯資料
  driver?: Driver
  bus?: Bus
  shift?: Shift
}

// 班別組資料模型
export interface ShiftGroup {
  id: string
  name: string
  description?: string | null
  color: string
  isActive: boolean
  createdAt: string | Date
  updatedAt: string | Date
  
  // 關聯資料
  timeSlots?: ShiftTimeSlot[]
  drivers?: Driver[]
  _count?: {
    drivers: number
  }
}

// 班別時間段資料模型
export interface ShiftTimeSlot {
  id: string
  shiftGroupId: string
  startTime: string // HH:mm 格式
  endTime: string   // HH:mm 格式
  dayOfWeek?: number | null // 0-6, null表示每天
  createdAt: string | Date
  
  // 關聯資料
  shiftGroup?: ShiftGroup
}

// 司機-公車組合資料模型
export interface DriverBusTeam {
  id: string
  name: string
  driverId: string
  busId: string
  isActive: boolean
  priority: number
  createdAt: string | Date
  updatedAt: string | Date
  
  // 關聯資料
  driver?: Driver
  bus?: Bus
}

// 衝突資料模型
export interface Conflict {
  id: string
  type: 'driver_overlap' | 'bus_overlap' | 'resource_unavailable'
  scheduleIds: string[]
  message: string
  severity: 'warning' | 'error'
}