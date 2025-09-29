interface ViewModeToggleProps {
  viewMode: 'driver' | 'bus'
  onViewModeChange: (mode: 'driver' | 'bus') => void
  className?: string
  disabled?: boolean
}

export default function ViewModeToggle({
  viewMode,
  onViewModeChange,
  className = '',
  disabled = false
}: ViewModeToggleProps) {
  return (
    <div className={`flex items-center space-x-1 bg-gray-100 rounded-lg p-1 ${className}`}>
      <button
        onClick={() => onViewModeChange('driver')}
        disabled={disabled}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          viewMode === 'driver'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <div className="flex items-center space-x-1">
          <span>👤</span>
          <span>按司機檢視</span>
        </div>
      </button>
      <button
        onClick={() => onViewModeChange('bus')}
        disabled={disabled}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          viewMode === 'bus'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <div className="flex items-center space-x-1">
          <span>🚌</span>
          <span>按公車檢視</span>
        </div>
      </button>
    </div>
  )
}