import { useState } from 'react'
import { PencilIcon, TrashIcon, UserIcon } from '@heroicons/react/24/outline'
import Button from '../ui/Button'
import { Driver } from '../../types'

interface DriverListProps {
  drivers: Driver[]
  onEdit: (driver: Driver) => void
  onDelete: (driver: Driver) => void
  isLoading?: boolean
}

const statusLabels = {
  available: '可用',
  on_leave: '休假',
  unavailable: '不可用',
}

const statusColors = {
  available: 'bg-green-100 text-green-800',
  on_leave: 'bg-yellow-100 text-yellow-800',
  unavailable: 'bg-red-100 text-red-800',
}

const licenseTypeLabels = {
  regular: '普通駕照',
  professional: '職業駕照',
}

export default function DriverList({ 
  drivers, 
  onEdit, 
  onDelete, 
  isLoading = false 
}: DriverListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleDelete = (driver: Driver) => {
    if (deleteConfirm === driver.id) {
      onDelete(driver)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(driver.id)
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

  if (drivers.length === 0) {
    return (
      <div className="card text-center py-12">
        <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">沒有司機資料</h3>
        <p className="mt-1 text-sm text-gray-500">開始新增第一位司機吧！</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                司機資訊
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                駕照類型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                班別組
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                狀態
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                公車組合
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {drivers.map((driver) => (
              <tr key={driver.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <UserIcon className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {driver.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        員工編號: {driver.employeeId}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {licenseTypeLabels[driver.licenseType as keyof typeof licenseTypeLabels]}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {driver.shiftGroup ? (
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: driver.shiftGroup.color }}
                      ></div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {driver.shiftGroup.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {driver.shiftGroup.timeSlots?.map(slot => 
                            `${slot.startTime}-${slot.endTime}`
                          ).join(', ')}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">未分配</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    statusColors[driver.status as keyof typeof statusColors]
                  }`}>
                    {statusLabels[driver.status as keyof typeof statusLabels]}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {driver.driverBusTeams && driver.driverBusTeams.length > 0 ? (
                    <div className="space-y-1">
                      {driver.driverBusTeams.slice(0, 2).map((team) => (
                        <div key={team.id} className="flex items-center text-xs">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs ${
                            team.priority === 1 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {team.bus?.plateNumber}
                          </span>
                        </div>
                      ))}
                      {driver.driverBusTeams.length > 2 && (
                        <div className="text-xs text-gray-400">
                          +{driver.driverBusTeams.length - 2} 更多
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">無組合</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(driver)}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant={deleteConfirm === driver.id ? "destructive" : "ghost"}
                      onClick={() => handleDelete(driver)}
                    >
                      <TrashIcon className="h-4 w-4" />
                      {deleteConfirm === driver.id && (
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