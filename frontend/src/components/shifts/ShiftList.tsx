import { useState } from 'react'
import { PencilIcon, TrashIcon, ClockIcon } from '@heroicons/react/24/outline'
import Button from '../ui/Button'
import { Shift } from '../../types'

interface ShiftListProps {
  shifts: Shift[]
  onEdit: (shift: Shift) => void
  onDelete: (shift: Shift) => void
  isLoading?: boolean
}

const shiftTypeLabels = {
  morning: '早班',
  afternoon: '午班',
  evening: '晚班',
  night: '夜班',
}

const shiftTypeColors = {
  morning: 'bg-yellow-100 text-yellow-800',
  afternoon: 'bg-orange-100 text-orange-800',
  evening: 'bg-purple-100 text-purple-800',
  night: 'bg-indigo-100 text-indigo-800',
}

export default function ShiftList({ 
  shifts, 
  onEdit, 
  onDelete, 
  isLoading = false 
}: ShiftListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleDelete = (shift: Shift) => {
    if (deleteConfirm === shift.id) {
      onDelete(shift)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(shift.id)
      // 3秒後自動取消確認
      setTimeout(() => setDeleteConfirm(null), 3000)
    }
  }

  // 計算班次時長
  const calculateDuration = (startTime: string, endTime: string) => {
    const [startHour, startMin] = startTime.split(':').map(Number)
    const [endHour, endMin] = endTime.split(':').map(Number)
    
    let startMinutes = startHour * 60 + startMin
    let endMinutes = endHour * 60 + endMin
    
    // 處理跨日情況
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60
    }
    
    const durationMinutes = endMinutes - startMinutes
    const hours = Math.floor(durationMinutes / 60)
    const minutes = durationMinutes % 60
    
    return `${hours}小時${minutes > 0 ? `${minutes}分` : ''}`
  }

  if (isLoading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (shifts.length === 0) {
    return (
      <div className="card text-center py-12">
        <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">沒有班次資料</h3>
        <p className="mt-1 text-sm text-gray-500">開始新增第一個班次吧！</p>
      </div>
    )
  }

  // 按時間排序
  const sortedShifts = [...shifts].sort((a, b) => {
    return a.startTime.localeCompare(b.startTime)
  })

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                班次名稱
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                時間範圍
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                時長
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                班次類型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                建立時間
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedShifts.map((shift) => (
              <tr key={shift.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <ClockIcon className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {shift.name}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {shift.startTime} - {shift.endTime}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {calculateDuration(shift.startTime, shift.endTime)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    shiftTypeColors[shift.shiftType as keyof typeof shiftTypeColors]
                  }`}>
                    {shiftTypeLabels[shift.shiftType as keyof typeof shiftTypeLabels]}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(shift.createdAt).toLocaleDateString('zh-TW')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(shift)}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant={deleteConfirm === shift.id ? "destructive" : "ghost"}
                      onClick={() => handleDelete(shift)}
                    >
                      <TrashIcon className="h-4 w-4" />
                      {deleteConfirm === shift.id && (
                        <span className="ml-1 text-xs">確認?</span>
                      )}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}