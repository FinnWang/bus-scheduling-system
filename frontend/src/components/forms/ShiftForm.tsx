import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { Shift } from '../../types'

const shiftSchema = z.object({
  name: z.string().min(1, '班次名稱為必填'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, '請輸入正確的時間格式 (HH:mm)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, '請輸入正確的時間格式 (HH:mm)'),
  shiftType: z.enum(['morning', 'afternoon', 'evening', 'night'], {
    errorMap: () => ({ message: '請選擇班次類型' })
  }),
}).refine((data) => {
  // 驗證結束時間不能早於開始時間 (除非跨日)
  const [startHour, startMin] = data.startTime.split(':').map(Number)
  const [endHour, endMin] = data.endTime.split(':').map(Number)
  
  const startMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin
  
  // 允許跨日班次 (如夜班 22:00-06:00)
  return endMinutes !== startMinutes
}, {
  message: '結束時間不能與開始時間相同',
  path: ['endTime']
})

type ShiftFormData = z.infer<typeof shiftSchema>

interface ShiftFormProps {
  shift?: Shift
  onSubmit: (data: ShiftFormData) => void
  onCancel: () => void
  isLoading?: boolean
}

export default function ShiftForm({ 
  shift, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: ShiftFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ShiftFormData>({
    resolver: zodResolver(shiftSchema),
    defaultValues: shift ? {
      name: shift.name,
      startTime: shift.startTime,
      endTime: shift.endTime,
      shiftType: shift.shiftType as 'morning' | 'afternoon' | 'evening' | 'night',
    } : {
      shiftType: 'morning',
    },
  })

  // 監聽時間變化以計算時長
  const startTime = watch('startTime')
  const endTime = watch('endTime')

  const calculateDuration = () => {
    if (!startTime || !endTime) return ''
    
    const [startHour, startMin] = startTime.split(':').map(Number)
    const [endHour, endMin] = endTime.split(':').map(Number)
    
    let startMinutes = startHour * 60 + startMin
    let endMinutes = endHour * 60 + endMin
    
    // 處理跨日情況
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60
    }
    
    const durationMinutes = endMinutes - startMinutes
    const hours = Math.floor(durationMinutes / 60)
    const minutes = durationMinutes % 60
    
    return `${hours}小時${minutes > 0 ? `${minutes}分` : ''}`
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="班次名稱"
          {...register('name')}
          error={errors.name?.message}
          placeholder="例如: 早班"
        />
        
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            班次類型
          </label>
          <select
            {...register('shiftType')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="morning">早班</option>
            <option value="afternoon">午班</option>
            <option value="evening">晚班</option>
            <option value="night">夜班</option>
          </select>
          {errors.shiftType && (
            <p className="text-sm text-red-600">{errors.shiftType.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            開始時間
          </label>
          <input
            type="time"
            {...register('startTime')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.startTime && (
            <p className="text-sm text-red-600">{errors.startTime.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            結束時間
          </label>
          <input
            type="time"
            {...register('endTime')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.endTime && (
            <p className="text-sm text-red-600">{errors.endTime.message}</p>
          )}
        </div>
      </div>

      {/* 時長顯示 */}
      {startTime && endTime && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">⏱</span>
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-blue-900">
                班次時長: {calculateDuration()}
              </p>
              <p className="text-sm text-blue-700">
                {startTime} - {endTime}
                {(() => {
                  const [startHour] = startTime.split(':').map(Number)
                  const [endHour] = endTime.split(':').map(Number)
                  return endHour < startHour ? ' (跨日)' : ''
                })()}
              </p>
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
          {isLoading ? '儲存中...' : (shift ? '更新' : '新增')}
        </Button>
      </div>
    </form>
  )
}