import { Schedule } from '../types'

export interface ColorScheme {
  background: string
  border: string
  text: string
  hover: string
}

// 班次類型顏色方案
export const shiftTypeColors: Record<string, ColorScheme> = {
  morning: {
    background: 'bg-orange-500',
    border: 'border-orange-600',
    text: 'text-white',
    hover: 'hover:bg-orange-600'
  },
  afternoon: {
    background: 'bg-yellow-500',
    border: 'border-yellow-600',
    text: 'text-white',
    hover: 'hover:bg-yellow-600'
  },
  evening: {
    background: 'bg-purple-500',
    border: 'border-purple-600',
    text: 'text-white',
    hover: 'hover:bg-purple-600'
  },
  night: {
    background: 'bg-indigo-500',
    border: 'border-indigo-600',
    text: 'text-white',
    hover: 'hover:bg-indigo-600'
  },
  default: {
    background: 'bg-blue-500',
    border: 'border-blue-600',
    text: 'text-white',
    hover: 'hover:bg-blue-600'
  }
}

// 排班狀態顏色方案
export const statusColors: Record<string, ColorScheme> = {
  scheduled: {
    background: 'bg-blue-500',
    border: 'border-blue-600',
    text: 'text-white',
    hover: 'hover:bg-blue-600'
  },
  in_progress: {
    background: 'bg-green-500',
    border: 'border-green-600',
    text: 'text-white',
    hover: 'hover:bg-green-600'
  },
  completed: {
    background: 'bg-gray-500',
    border: 'border-gray-600',
    text: 'text-white',
    hover: 'hover:bg-gray-600'
  },
  cancelled: {
    background: 'bg-red-400',
    border: 'border-red-500',
    text: 'text-white',
    hover: 'hover:bg-red-500'
  }
}

// 衝突狀態顏色方案
export const conflictColors: ColorScheme = {
  background: 'bg-red-500',
  border: 'border-red-600',
  text: 'text-white',
  hover: 'hover:bg-red-600'
}

// 根據排班項目獲取顏色方案
export function getScheduleColors(
  schedule: Schedule, 
  isConflicted: boolean = false,
  colorBy: 'status' | 'shiftType' = 'shiftType'
): ColorScheme {
  if (isConflicted) {
    return conflictColors
  }

  if (colorBy === 'status') {
    return statusColors[schedule.status] || statusColors.scheduled
  }

  // 按班次類型著色
  const shiftType = schedule.shift?.shiftType || 'default'
  return shiftTypeColors[shiftType] || shiftTypeColors.default
}

// 生成完整的 CSS 類名字符串
export function getScheduleColorClasses(
  schedule: Schedule,
  isConflicted: boolean = false,
  colorBy: 'status' | 'shiftType' = 'shiftType'
): string {
  const colors = getScheduleColors(schedule, isConflicted, colorBy)
  return `${colors.background} ${colors.border} ${colors.text} ${colors.hover}`
}

// 班次類型圖標
export const shiftTypeIcons: Record<string, string> = {
  morning: '🌅',
  afternoon: '☀️',
  evening: '🌆',
  night: '🌙',
  default: '🚌'
}

// 狀態圖標
export const statusIcons: Record<string, string> = {
  scheduled: '📅',
  in_progress: '🚌',
  completed: '✅',
  cancelled: '❌'
}

// 獲取班次類型圖標
export function getShiftTypeIcon(shiftType?: string): string {
  return shiftTypeIcons[shiftType || 'default'] || shiftTypeIcons.default
}

// 獲取狀態圖標
export function getStatusIcon(status: string): string {
  return statusIcons[status] || statusIcons.scheduled
}

// 狀態文字對照
export const statusLabels: Record<string, string> = {
  scheduled: '已排班',
  in_progress: '進行中',
  completed: '已完成',
  cancelled: '已取消'
}

// 班次類型文字對照
export const shiftTypeLabels: Record<string, string> = {
  morning: '早班',
  afternoon: '中班',
  evening: '晚班',
  night: '夜班'
}

// 獲取狀態文字
export function getStatusLabel(status: string): string {
  return statusLabels[status] || status
}

// 獲取班次類型文字
export function getShiftTypeLabel(shiftType?: string): string {
  return shiftTypeLabels[shiftType || ''] || shiftType || '未指定'
}