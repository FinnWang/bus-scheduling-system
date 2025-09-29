import { useState } from 'react'
import { PencilIcon, TrashIcon, ClockIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import Button from '../ui/Button'
import { ShiftGroup } from '../../types'

interface ShiftGroupListProps {
  shiftGroups: ShiftGroup[]
  onEdit: (shiftGroup: ShiftGroup) => void
  onDelete: (shiftGroup: ShiftGroup) => void
  isLoading?: boolean
}

export default function ShiftGroupList({ 
  shiftGroups, 
  onEdit, 
  onDelete, 
  isLoading = false 
}: ShiftGroupListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleDelete = (shiftGroup: ShiftGroup) => {
    if (deleteConfirm === shiftGroup.id) {
      onDelete(shiftGroup)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(shiftGroup.id)
      // 3秒後自動取消確認
      setTimeout(() => setDeleteConfirm(null), 3000)
    }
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

  if (shiftGroups.length === 0) {
    return (
      <div className="card text-center py-12">
        <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">沒有班別組資料</h3>
        <p className="mt-1 text-sm text-gray-500">開始建立第一個班別組吧！</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {shiftGroups.map((shiftGroup) => (
        <div key={shiftGroup.id} className="card">
          {/* 班別組標題 */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div 
                className="w-4 h-4 rounded-full" 
                style={{ backgroundColor: shiftGroup.color }}
              ></div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  {shiftGroup.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {shiftGroup.description}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                shiftGroup.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {shiftGroup.isActive ? '啟用' : '停用'}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onEdit(shiftGroup)}
              >
                <PencilIcon className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant={deleteConfirm === shiftGroup.id ? "destructive" : "ghost"}
                onClick={() => handleDelete(shiftGroup)}
              >
                <TrashIcon className="h-4 w-4" />
                {deleteConfirm === shiftGroup.id && (
                  <span className="ml-1 text-xs">確認?</span>
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 時間段資訊 */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                <ClockIcon className="h-4 w-4 mr-2" />
                工作時間段
              </h4>
              <div className="space-y-2">
                {shiftGroup.timeSlots && shiftGroup.timeSlots.length > 0 ? (
                  shiftGroup.timeSlots.map((slot, index) => (
                    <div key={slot.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          時段 {index + 1}
                        </span>
                        <span className="text-sm text-gray-600">
                          {slot.startTime} - {slot.endTime}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {(() => {
                          const [startHour, startMin] = slot.startTime.split(':').map(Number)
                          const [endHour, endMin] = slot.endTime.split(':').map(Number)
                          let startMinutes = startHour * 60 + startMin
                          let endMinutes = endHour * 60 + endMin
                          if (endMinutes < startMinutes) endMinutes += 24 * 60
                          const duration = endMinutes - startMinutes
                          const hours = Math.floor(duration / 60)
                          const minutes = duration % 60
                          return `${hours}h${minutes > 0 ? `${minutes}m` : ''}`
                        })()}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500 italic">
                    尚未設定時間段
                  </div>
                )}
              </div>
            </div>

            {/* 司機資訊 */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                <UserGroupIcon className="h-4 w-4 mr-2" />
                分配司機 ({shiftGroup._count?.drivers || 0} 人)
              </h4>
              <div className="space-y-2">
                {shiftGroup.drivers && shiftGroup.drivers.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {shiftGroup.drivers.slice(0, 6).map((driver) => (
                      <div key={driver.id} className="flex items-center space-x-2 bg-gray-50 rounded-lg p-2">
                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-xs text-blue-600 font-medium">
                            {driver.name.charAt(0)}
                          </span>
                        </div>
                        <span className="text-sm text-gray-900 truncate">
                          {driver.name}
                        </span>
                      </div>
                    ))}
                    {shiftGroup.drivers.length > 6 && (
                      <div className="flex items-center justify-center bg-gray-100 rounded-lg p-2">
                        <span className="text-xs text-gray-500">
                          +{shiftGroup.drivers.length - 6} 更多
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 italic">
                    尚未分配司機
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 總工作時長 */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">總工作時長:</span>
              <span className="font-medium text-gray-900">
                {shiftGroup.timeSlots ? (() => {
                  const totalMinutes = shiftGroup.timeSlots.reduce((sum, slot) => {
                    const [startHour, startMin] = slot.startTime.split(':').map(Number)
                    const [endHour, endMin] = slot.endTime.split(':').map(Number)
                    let startMinutes = startHour * 60 + startMin
                    let endMinutes = endHour * 60 + endMin
                    if (endMinutes < startMinutes) endMinutes += 24 * 60
                    return sum + (endMinutes - startMinutes)
                  }, 0)
                  const hours = Math.floor(totalMinutes / 60)
                  const minutes = totalMinutes % 60
                  return `${hours}小時${minutes > 0 ? `${minutes}分` : ''}`
                })() : '0小時'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}