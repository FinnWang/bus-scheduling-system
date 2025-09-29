import { useEffect, useState } from 'react'
import { useAppStore } from '../stores'
import SchedulingBoard from '../components/scheduling/SchedulingBoard'
import TeamSchedulingBoard from '../components/scheduling/TeamSchedulingBoard'
import DatePicker from '../components/scheduling/DatePicker'
import Button from '../components/ui/Button'
import { DragProvider } from '../contexts/DragContext'
import { UserGroupIcon, UserIcon, TruckIcon } from '@heroicons/react/24/outline'

type SchedulingMode = 'team' | 'individual'

export default function SchedulingPage() {
  const { 
    selectedDate, 
    setSelectedDate,
    drivers,
    buses,
    setDrivers,
    setBuses,
    loading,
    setLoading
  } = useAppStore()
  
  const [schedulingMode, setSchedulingMode] = useState<SchedulingMode>('team')

  // 載入基礎資料
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        // TODO: 在後續任務中實作 tRPC API 呼叫
        // 目前使用模擬資料
        const mockDrivers = [
          {
            id: '1',
            employeeId: 'D001',
            name: '張三',
            licenseType: 'professional' as const,
            status: 'AVAILABLE' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: '2',
            employeeId: 'D002',
            name: '李四',
            licenseType: 'regular' as const,
            status: 'AVAILABLE' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: '3',
            employeeId: 'D003',
            name: '王五',
            licenseType: 'professional' as const,
            status: 'ON_LEAVE' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ]

        const mockBuses = [
          {
            id: '1',
            plateNumber: 'ABC-1234',
            model: '金龍客車',
            seats: 45,
            status: 'AVAILABLE' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: '2',
            plateNumber: 'DEF-5678',
            model: '宇通客車',
            seats: 50,
            status: 'AVAILABLE' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: '3',
            plateNumber: 'GHI-9012',
            model: '比亞迪客車',
            seats: 40,
            status: 'MAINTENANCE' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ]

        setDrivers(mockDrivers)
        setBuses(mockBuses)
      } catch (error) {
        console.error('載入資料失敗:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [setDrivers, setBuses, setLoading])

  return (
    <DragProvider>
      <div>
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">排班管理</h1>
              <p className="mt-2 text-gray-600">
                {schedulingMode === 'team' ? '基於司機-公車組合的排班管理' : '個別資源排班管理'}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* 排班模式切換 */}
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                <Button
                  size="sm"
                  className={schedulingMode === 'team' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}
                  onClick={() => setSchedulingMode('team')}
                  className="flex items-center space-x-2"
                >
                  <UserGroupIcon className="h-4 w-4" />
                  <span>組合排班</span>
                </Button>
                <Button
                  size="sm"
                  className={schedulingMode === 'individual' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}
                  onClick={() => setSchedulingMode('individual')}
                  className="flex items-center space-x-2"
                >
                  <div className="flex items-center space-x-1">
                    <UserIcon className="h-4 w-4" />
                    <TruckIcon className="h-4 w-4" />
                  </div>
                  <span>個別排班</span>
                </Button>
              </div>
              
              <DatePicker
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">載入中...</p>
            </div>
          </div>
        ) : (
          <>
            {schedulingMode === 'team' ? (
              <TeamSchedulingBoard />
            ) : (
              <SchedulingBoard />
            )}
          </>
        )}
      </div>
    </DragProvider>
  )
}