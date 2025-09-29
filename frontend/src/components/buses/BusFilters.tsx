import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline'

interface BusFiltersProps {
  search: string
  onSearchChange: (search: string) => void
  status: 'AVAILABLE' | 'MAINTENANCE' | 'UNAVAILABLE' | ''
  onStatusChange: (status: 'AVAILABLE' | 'MAINTENANCE' | 'UNAVAILABLE' | '') => void
}

export default function BusFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: BusFiltersProps) {
  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜尋車牌號碼或車型..."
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
              onChange={(e) => onStatusChange(e.target.value as 'AVAILABLE' | 'MAINTENANCE' | 'UNAVAILABLE' | '')}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="">所有狀態</option>
              <option value="AVAILABLE">可用</option>
              <option value="MAINTENANCE">維修中</option>
              <option value="UNAVAILABLE">不可用</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}