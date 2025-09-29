import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { Driver, Bus } from '../../types'

const teamSchema = z.object({
  driverId: z.string().min(1, '請選擇司機'),
  busId: z.string().min(1, '請選擇公車'),
  name: z.string().optional(),
  priority: z.number().min(1).max(10).default(1),
})

type TeamFormData = z.infer<typeof teamSchema>

interface TeamFormProps {
  drivers: Driver[]
  buses: Bus[]
  onSubmit: (data: TeamFormData) => void
  onCancel: () => void
  isLoading?: boolean
}

export default function TeamForm({ 
  drivers, 
  buses, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: TeamFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TeamFormData>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      priority: 1,
    },
  })

  const selectedDriverId = watch('driverId')
  const selectedBusId = watch('busId')

  // 自動生成組合名稱
  const generateTeamName = () => {
    const driver = drivers.find(d => d.id === selectedDriverId)
    const bus = buses.find(b => b.id === selectedBusId)
    
    if (driver && bus) {
      const name = `${driver.name}-${bus.plateNumber}`
      setValue('name', name)
    }
  }

  // 監聽司機和公車選擇變化
  React.useEffect(() => {
    if (selectedDriverId && selectedBusId) {
      generateTeamName()
    }
  }, [selectedDriverId, selectedBusId])

  // 過濾可用的司機和公車
  const availableDrivers = drivers.filter(d => d.status === 'AVAILABLE')
  const availableBuses = buses.filter(b => b.status === 'AVAILABLE')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            選擇司機
          </label>
          <select
            {...register('driverId')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">請選擇司機</option>
            {availableDrivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name} ({driver.employeeId})
                {driver.shiftGroup && ` - ${driver.shiftGroup.name}`}
              </option>
            ))}
          </select>
          {errors.driverId && (
            <p className="text-sm text-red-600">{errors.driverId.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            選擇公車
          </label>
          <select
            {...register('busId')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">請選擇公車</option>
            {availableBuses.map((bus) => (
              <option key={bus.id} value={bus.id}>
                {bus.plateNumber} - {bus.model} ({bus.seats}座)
              </option>
            ))}
          </select>
          {errors.busId && (
            <p className="text-sm text-red-600">{errors.busId.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="組合名稱"
          {...register('name')}
          error={errors.name?.message}
          placeholder="自動生成或手動輸入"
        />
        
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            優先級
          </label>
          <select
            {...register('priority', { valueAsNumber: true })}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value={1}>1 - 主要組合</option>
            <option value={2}>2 - 備用組合</option>
            <option value={3}>3 - 後備組合</option>
          </select>
          {errors.priority && (
            <p className="text-sm text-red-600">{errors.priority.message}</p>
          )}
        </div>
      </div>

      {/* 預覽 */}
      {selectedDriverId && selectedBusId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">組合預覽</h4>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">司</span>
              </div>
              <span className="text-sm text-blue-800">
                {drivers.find(d => d.id === selectedDriverId)?.name}
              </span>
            </div>
            <span className="text-blue-600">+</span>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">車</span>
              </div>
              <span className="text-sm text-blue-800">
                {buses.find(b => b.id === selectedBusId)?.plateNumber}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-6 border-t">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        >
          取消
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? '建立中...' : '建立組合'}
        </Button>
      </div>
    </form>
  )
}