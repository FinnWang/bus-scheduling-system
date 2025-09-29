import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline'

import { trpc } from '../../utils/trpc'

interface DriverFiltersProps {
  search: string
  onSearchChange: (search: string) => void
  status: 'AVAILABLE' | 'ON_LEAVE' | 'UNAVAILABLE' | ''
  onStatusChange: (status: 'AVAILABLE' | 'ON_LEAVE' | 'UNAVAILABLE' | '') => void
  shiftGroupId: string
  onShiftGroupChange: (shiftGroupId: string) => void
}

export default function DriverFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  shiftGroupId,
  onShiftGroupChange,
}: DriverFiltersProps) {
  // 獲取班別組列表
  const { data: shiftGroups = [] } = trpc.drivers.getShiftGroups.useQuery()
  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜尋司機姓名或員工編號..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="sm:w-48">
          <div className="relative">
            <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as 'AVAILABLE' | 'ON_LEAVE' | 'UNAVAILABLE' | '')}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="">所有狀態</option>
              <option value="AVAILABLE">可用</option>
              <option value="ON_LEAVE">休假</option>
              <option value="UNAVAILABLE">不可用</option>
            </select>
          </div>
        </div>

        <div className="sm:w-48">
          <div className="relative">
            <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={shiftGroupId}
              onChange={(e) => onShiftGroupChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="">所有班別組</option>
              {shiftGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name} ({group._count?.drivers || 0}人)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}