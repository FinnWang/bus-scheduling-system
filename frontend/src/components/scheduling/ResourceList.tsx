import { Driver, Bus } from '../../types'

interface ResourceListProps {
  resources: Driver[] | Bus[]
  resourceType: 'driver' | 'bus'
  onResourceSelect?: (resource: Driver | Bus) => void
  selectedResourceId?: string
  className?: string
  isSchedulingBoard?: boolean
}

export default function ResourceList({ 
  resources, 
  resourceType, 
  onResourceSelect,
  selectedResourceId,
  className = '',
  isSchedulingBoard = false
}: ResourceListProps) {
  const getResourceLabel = (resource: Driver | Bus) => {
    if (resourceType === 'driver') {
      const driver = resource as Driver
      return driver.name
    } else {
      const bus = resource as Bus
      return bus.plateNumber
    }
  }

  const getResourceSubLabel = (resource: Driver | Bus) => {
    if (resourceType === 'driver') {
      const driver = resource as Driver
      return driver.employeeId
    } else {
      const bus = resource as Bus
      return bus.model
    }
  }

  const getResourceStatus = (resource: Driver | Bus) => {
    return resource.status
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'ON_LEAVE':
      case 'MAINTENANCE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'UNAVAILABLE':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return '可用'
      case 'ON_LEAVE':
        return '休假'
      case 'MAINTENANCE':
        return '維修'
      case 'UNAVAILABLE':
        return '不可用'
      default:
        return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return '●'
      case 'ON_LEAVE':
      case 'MAINTENANCE':
        return '◐'
      case 'UNAVAILABLE':
        return '○'
      default:
        return '●'
    }
  }

  // 排班板模式的渲染
  if (isSchedulingBoard) {
    return (
      <div className={`bg-gray-50 border-r-2 border-gray-300 ${className}`}>
        <div className="sticky top-0 z-10 px-3 py-4 border-b-2 border-gray-300 bg-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 text-center">
            {resourceType === 'driver' ? '司機' : '公車'}
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {resources.length === 0 ? (
            <div className="px-3 py-8 text-center text-gray-500">
              <p className="text-xs">
                暫無{resourceType === 'driver' ? '司機' : '公車'}
              </p>
            </div>
          ) : (
            resources.map((resource, index) => (
              <div
                key={resource.id}
                onClick={() => onResourceSelect?.(resource)}
                className={`px-3 py-4 hover:bg-gray-100 cursor-pointer transition-colors border-l-4 ${
                  selectedResourceId === resource.id 
                    ? 'bg-blue-50 border-blue-500' 
                    : getResourceStatus(resource) === 'AVAILABLE'
                      ? 'border-green-400'
                      : getResourceStatus(resource) === 'UNAVAILABLE'
                        ? 'border-red-400'
                        : 'border-yellow-400'
                }`}
                style={{ height: '60px' }}
              >
                <div className="flex items-center h-full">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs ${
                        getResourceStatus(resource) === 'AVAILABLE' ? 'text-green-600' :
                        getResourceStatus(resource) === 'UNAVAILABLE' ? 'text-red-600' :
                        'text-yellow-600'
                      }`}>
                        {getStatusIcon(getResourceStatus(resource))}
                      </span>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {getResourceLabel(resource)}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 truncate">
                      {getResourceSubLabel(resource)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    )
  }

  // 一般列表模式的渲染
  return (
    <div className={`bg-white border-r border-gray-200 ${className}`}>
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h3 className="text-sm font-medium text-gray-900">
          {resourceType === 'driver' ? '司機列表' : '公車列表'}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          共 {resources.length} 個{resourceType === 'driver' ? '司機' : '公車'}
        </p>
      </div>
      
      <div className="overflow-y-auto max-h-96">
        {resources.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500">
            <p className="text-sm">
              暫無{resourceType === 'driver' ? '司機' : '公車'}資料
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {resources.map((resource) => (
              <div
                key={resource.id}
                onClick={() => onResourceSelect?.(resource)}
                className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedResourceId === resource.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {getResourceLabel(resource)} ({getResourceSubLabel(resource)})
                    </p>
                    {resourceType === 'driver' && (
                      <p className="text-xs text-gray-500 mt-1">
                        駕照: {(resource as Driver).licenseType === 'professional' ? '職業' : '普通'}
                      </p>
                    )}
                    {resourceType === 'bus' && (
                      <p className="text-xs text-gray-500 mt-1">
                        座位: {(resource as Bus).seats} 人
                      </p>
                    )}
                  </div>
                  <div className="ml-2 flex-shrink-0">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(getResourceStatus(resource))}`}>
                      {getStatusText(getResourceStatus(resource))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}