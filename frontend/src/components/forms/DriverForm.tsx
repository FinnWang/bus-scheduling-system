import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { Driver } from '../../types'
import { trpc } from '../../utils/trpc'

const driverSchema = z.object({
  employeeId: z.string().min(1, '員工編號為必填'),
  name: z.string().min(1, '姓名為必填'),
  licenseType: z.enum(['regular', 'professional'], {
    errorMap: () => ({ message: '請選擇駕照類型' })
  }),
  status: z.enum(['available', 'on_leave', 'unavailable'], {
    errorMap: () => ({ message: '請選擇狀態' })
  }),
  shiftGroupId: z.string().optional(),
})

type DriverFormData = z.infer<typeof driverSchema>

interface DriverFormProps {
  driver?: Driver
  onSubmit: (data: DriverFormData) => void
  onCancel: () => void
  isLoading?: boolean
}

export default function DriverForm({ 
  driver, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: DriverFormProps) {
  // 獲取班別組列表
  const { data: shiftGroups = [] } = trpc.drivers.getShiftGroups.useQuery()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DriverFormData>({
    resolver: zodResolver(driverSchema),
    defaultValues: driver ? {
      employeeId: driver.employeeId,
      name: driver.name,
      licenseType: driver.licenseType as 'regular' | 'professional',
      status: driver.status as 'available' | 'on_leave' | 'unavailable',
      shiftGroupId: driver.shiftGroupId || '',
    } : {
      licenseType: 'professional',
      status: 'available',
      shiftGroupId: '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="員工編號"
          {...register('employeeId')}
          error={errors.employeeId?.message}
          placeholder="例如: D001"
        />
        
        <Input
          label="姓名"
          {...register('name')}
          error={errors.name?.message}
          placeholder="例如: 王大明"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            駕照類型
          </label>
          <select
            {...register('licenseType')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="regular">普通駕照</option>
            <option value="professional">職業駕照</option>
          </select>
          {errors.licenseType && (
            <p className="text-sm text-red-600">{errors.licenseType.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            狀態
          </label>
          <select
            {...register('status')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="available">可用</option>
            <option value="on_leave">休假</option>
            <option value="unavailable">不可用</option>
          </select>
          {errors.status && (
            <p className="text-sm text-red-600">{errors.status.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">
          班別組
        </label>
        <select
          {...register('shiftGroupId')}
          className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="">請選擇班別組</option>
          {shiftGroups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name} - {group.description}
            </option>
          ))}
        </select>
        {errors.shiftGroupId && (
          <p className="text-sm text-red-600">{errors.shiftGroupId.message}</p>
        )}
      </div>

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
          {isLoading ? '儲存中...' : (driver ? '更新' : '新增')}
        </Button>
      </div>
    </form>
  )
}