import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { Bus } from '../../types'

const busSchema = z.object({
  plateNumber: z.string().min(1, '車牌號碼為必填'),
  model: z.string().min(1, '車型為必填'),
  seats: z.number().min(1, '座位數必須大於 0').max(100, '座位數不能超過 100'),
  status: z.enum(['available', 'maintenance', 'unavailable'], {
    errorMap: () => ({ message: '請選擇狀態' })
  }),
})

type BusFormData = z.infer<typeof busSchema>

interface BusFormProps {
  bus?: Bus
  onSubmit: (data: BusFormData) => void
  onCancel: () => void
  isLoading?: boolean
}

export default function BusForm({ 
  bus, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: BusFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusFormData>({
    resolver: zodResolver(busSchema),
    defaultValues: bus ? {
      plateNumber: bus.plateNumber,
      model: bus.model,
      seats: bus.seats,
      status: bus.status as 'available' | 'maintenance' | 'unavailable',
    } : {
      seats: 45,
      status: 'available',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="車牌號碼"
          {...register('plateNumber')}
          error={errors.plateNumber?.message}
          placeholder="例如: ABC-1234"
        />
        
        <Input
          label="車型"
          {...register('model')}
          error={errors.model?.message}
          placeholder="例如: 金龍客車 XMQ6127"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            座位數
          </label>
          <input
            type="number"
            {...register('seats', { valueAsNumber: true })}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="45"
            min="1"
            max="100"
          />
          {errors.seats && (
            <p className="text-sm text-red-600">{errors.seats.message}</p>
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
            <option value="maintenance">維修中</option>
            <option value="unavailable">不可用</option>
          </select>
          {errors.status && (
            <p className="text-sm text-red-600">{errors.status.message}</p>
          )}
        </div>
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
          {isLoading ? '儲存中...' : (bus ? '更新' : '新增')}
        </Button>
      </div>
    </form>
  )
}