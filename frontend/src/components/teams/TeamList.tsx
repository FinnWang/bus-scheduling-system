import { useState } from 'react'
import { TrashIcon, UserGroupIcon, UserIcon, TruckIcon } from '@heroicons/react/24/outline'
import Button from '../ui/Button'
import { DriverBusTeam } from '../../types'

interface TeamListProps {
  teams: (DriverBusTeam & { driver: any })[]
  onDelete: (team: DriverBusTeam) => void
  isLoading?: boolean
}

const priorityLabels = {
  1: '主要',
  2: '備用',
  3: '後備',
}

const priorityColors = {
  1: 'bg-green-100 text-green-800',
  2: 'bg-yellow-100 text-yellow-800',
  3: 'bg-gray-100 text-gray-800',
}

export default function TeamList({ 
  teams, 
  onDelete, 
  isLoading = false 
}: TeamListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const handleDelete = (team: DriverBusTeam) => {
    if (deleteConfirm === team.id) {
      onDelete(team)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(team.id)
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

  if (teams.length === 0) {
    return (
      <div className="card text-center py-12">
        <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">沒有組合資料</h3>
        <p className="mt-1 text-sm text-gray-500">開始建立第一個司機-公車組合吧！</p>
      </div>
    )
  }

  // 按優先級排序
  const sortedTeams = [...teams].sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority - b.priority
    }
    return a.name.localeCompare(b.name)
  })

  return (
    <div className="space-y-4">
      {/* 按優先級分組顯示 */}
      {[1, 2, 3].map(priority => {
        const priorityTeams = sortedTeams.filter(team => team.priority === priority)
        if (priorityTeams.length === 0) return null

        return (
          <div key={priority} className="card">
            <div className="border-b border-gray-200 pb-3 mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {priorityLabels[priority as keyof typeof priorityLabels]}組合 
                <span className="ml-2 text-sm text-gray-500">({priorityTeams.length})</span>
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {priorityTeams.map((team) => (
                <div 
                  key={team.id} 
                  className={`
                    border rounded-lg p-4 hover:shadow-md transition-shadow
                    ${team.isActive ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}
                  `}
                >
                  {/* 組合標題 */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <UserGroupIcon className="h-5 w-5 text-gray-600" />
                      <span className="font-medium text-gray-900">{team.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        priorityColors[team.priority as keyof typeof priorityColors]
                      }`}>
                        {priorityLabels[team.priority as keyof typeof priorityLabels]}
                      </span>
                      <Button
                        size="sm"
                        variant={deleteConfirm === team.id ? "destructive" : "ghost"}
                        onClick={() => handleDelete(team)}
                      >
                        <TrashIcon className="h-4 w-4" />
                        {deleteConfirm === team.id && (
                          <span className="ml-1 text-xs">確認?</span>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* 司機資訊 */}
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {team.driver.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {team.driver.employeeId}
                      </p>
                    </div>
                  </div>

                  {/* 公車資訊 */}
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <TruckIcon className="w-5 h-5 text-green-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {team.bus?.plateNumber}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {team.bus?.model}
                      </p>
                    </div>
                  </div>

                  {/* 狀態指示器 */}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        team.isActive ? 'bg-green-500' : 'bg-gray-400'
                      }`}></div>
                      <span className="text-xs text-gray-500">
                        {team.isActive ? '啟用' : '停用'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(team.createdAt).toLocaleDateString('zh-TW')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}