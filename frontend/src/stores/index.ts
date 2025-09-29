import { create } from 'zustand'
import { Driver, Bus, Shift, Schedule, Conflict } from '../types'

interface AppState {
  // 基礎資料
  drivers: Driver[]
  buses: Bus[]
  shifts: Shift[]
  
  // 排班資料
  schedules: Schedule[]
  selectedDate: Date
  viewMode: 'driver' | 'bus'
  
  // UI狀態
  conflicts: Conflict[]
  loading: boolean
}

interface AppActions {
  // 資料操作
  setDrivers: (drivers: Driver[]) => void
  setBuses: (buses: Bus[]) => void
  setShifts: (shifts: Shift[]) => void
  setSchedules: (schedules: Schedule[]) => void
  
  // UI操作
  setViewMode: (mode: 'driver' | 'bus') => void
  setSelectedDate: (date: Date) => void
  setConflicts: (conflicts: Conflict[]) => void
  setLoading: (loading: boolean) => void
}

export const useAppStore = create<AppState & AppActions>((set) => ({
  // 初始狀態
  drivers: [],
  buses: [],
  shifts: [],
  schedules: [],
  selectedDate: new Date(),
  viewMode: 'driver',
  conflicts: [],
  loading: false,
  
  // 操作方法
  setDrivers: (drivers) => set({ drivers }),
  setBuses: (buses) => set({ buses }),
  setShifts: (shifts) => set({ shifts }),
  setSchedules: (schedules) => set({ schedules }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setConflicts: (conflicts) => set({ conflicts }),
  setLoading: (loading) => set({ loading }),
}))