import { useState, useMemo } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import DatePicker from './DatePicker'

export type ViewType = 'day' | 'week' | 'month'

interface TimeRangeControlProps {
  selectedDate: Date
  viewType: ViewType
  onDateChange: (date: Date) => void
  onViewTypeChange: (viewType: ViewType) => void
  className?: string
}

export default function TimeRangeControl({
  selectedDate,
  viewType,
  onDateChange,
  onViewTypeChange,
  className = ''
}: TimeRangeControlProps) {
  // 計算當前顯示的時間範圍
  const timeRange = useMemo(() => {
    const date = new Date(selectedDate)
    
    switch (viewType) {
      case 'day':
        return {
          start: new Date(date),
          end: new Date(date),
          label: date.toLocaleDateString('zh-TW', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
          })
        }
      
      case 'week':
        // 計算週的開始和結束（週一到週日）
        const dayOfWeek = date.getDay()
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
        const weekStart = new Date(date)
        weekStart.setDate(date.getDate() + mondayOffset)
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        
        return {
          start: weekStart,
          end: weekEnd,
          label: `${weekStart.toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' })}`
        }
      
      case 'month':
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
        
        return {
          start: monthStart,
          end: monthEnd,
          label: date.toLocaleDateString('zh-TW', {
            year: 'numeric',
            month: 'long'
          })
        }
      
      default:
        return {
          start: new Date(date),
          end: new Date(date),
          label: date.toLocaleDateString('zh-TW')
        }
    }
  }, [selectedDate, viewType])

  // 導航到上一個/下一個時間段
  const navigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate)
    const offset = direction === 'prev' ? -1 : 1
    
    switch (viewType) {
      case 'day':
        newDate.setDate(newDate.getDate() + offset)
        break
      case 'week':
        newDate.setDate(newDate.getDate() + (offset * 7))
        break
      case 'month':
        newDate.setMonth(newDate.getMonth() + offset)
        break
    }
    
    onDateChange(newDate)
  }

  // 跳轉到今天
  const goToToday = () => {
    onDateChange(new Date())
  }

  // 檢查是否是今天/本週/本月
  const isCurrentPeriod = useMemo(() => {
    const today = new Date()
    
    switch (viewType) {
      case 'day':
        return selectedDate.toDateString() === today.toDateString()
      case 'week':
        const todayWeekStart = new Date(today)
        const dayOfWeek = today.getDay()
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
        todayWeekStart.setDate(today.getDate() + mondayOffset)
        
        return timeRange.start.toDateString() === todayWeekStart.toDateString()
      case 'month':
        return selectedDate.getFullYear() === today.getFullYear() && 
               selectedDate.getMonth() === today.getMonth()
      default:
        return false
    }
  }, [selectedDate, viewType, timeRange])

  return (
    <div className={`flex items-center space-x-4 ${className}`}>
      {/* 檢視類型切換 */}
      <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => onViewTypeChange('day')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            viewType === 'day'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          日檢視
        </button>
        <button
          onClick={() => onViewTypeChange('week')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            viewType === 'week'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          週檢視
        </button>
        <button
          onClick={() => onViewTypeChange('month')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            viewType === 'month'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          月檢視
        </button>
      </div>

      {/* 時間導航 */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => navigate('prev')}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          title={`上一${viewType === 'day' ? '天' : viewType === 'week' ? '週' : '月'}`}
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3">
          <div className="text-lg font-semibold text-gray-900 min-w-0">
            {timeRange.label}
          </div>
          
          {!isCurrentPeriod && (
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
            >
              今天
            </button>
          )}
        </div>

        <button
          onClick={() => navigate('next')}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          title={`下一${viewType === 'day' ? '天' : viewType === 'week' ? '週' : '月'}`}
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>

      {/* 日期選擇器 */}
      <DatePicker
        selectedDate={selectedDate}
        onDateChange={onDateChange}
      />
    </div>
  )
}