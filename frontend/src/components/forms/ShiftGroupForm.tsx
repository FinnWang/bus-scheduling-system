import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { ShiftGroup } from '../../types'

const timeSlotSchema = z.object({
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, '請輸入正確的時間格式 (HH:mm)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, '請輸入正確的時間格式 (HH:mm)'),
  dayOfWeek: z.number().min(0).max(6).optional(),
})

const shiftGroupSchema = z.object({
  name: z.string().min(1, '班別組名稱為必填'),
  description: z.string().optional(),
  color: z.string().min(1, '請選擇顏色'),
  isActive: z.boolean().default(true),
  timeSlots: z.array(timeSlotSchema).min(1, '至少需要一個時間段'),
})

type ShiftGroupFormData = z.infer<typeof shiftGroupSchema>

interface ShiftGroupFormProps {
  shiftGroup?: ShiftGroup
  onSubmit: (data: any) => void
  onCancel: () => void
  isLoading?: boolean
}

const predefinedColors = [
  '#3B82F6', // 藍色
  '#EF4444', // 紅色
  '#10B981', // 綠色
  '#8B5CF6', // 紫色
  '#F59E0B', // 橙色
  '#06B6D4', // 青色
  '#84CC16', // 萊姆色
  '#F97316', // 橘色
]

// const dayLabels = ['日', '一', '二', '三', '四', '五', '六'] // 保留供未來使用

export default function ShiftGroupForm({ 
  shiftGroup, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: ShiftGroupFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ShiftGroupFormData>({
    resolver: zodResolver(shiftGroupSchema),
    defaultValues: shiftGroup ? {
      name: shiftGroup.name,
      description: shiftGroup.description || '',
      color: shiftGroup.color,
      isActive: shiftGroup.isActive,
      timeSlots: shiftGroup.timeSlots?.map(slot => ({
        startTime: slot.startTime,
        endTime: slot.endTime,
        dayOfWeek: slot.dayOfWeek || undefined,
      })) || [{ startTime: '08:00', endTime: '17:00' }],
    } : {
      name: '',
      description: '',
      color: predefinedColors[0],
      isActive: true,
      timeSlots: [{ startTime: '08:00', endTime: '17:00' }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'timeSlots',
  })

  const selectedColor = watch('color')
  const timeSlots = watch('timeSlots')

  // 計算總工作時長
  const calculateTotalDuration = () => {
    if (!timeSlots) return '0小時'
    
    const totalMinutes = timeSlots.reduce((sum, slot) => {
      if (!slot.startTime || !slot.endTime) return sum
      
      const [startHour, startMin] = slot.startTime.split(':').map(Number)
      const [endHour, endMin] = slot.endTime.split(':').map(Number)
      
      let startMinutes = startHour * 60 + startMin
      let endMinutes = endHour * 60 + endMin
      
      // 處理跨日情況
      if (endMinutes < startMinutes) {
        endMinutes += 24 * 60
      }
      
      return sum + (endMinutes - startMinutes)
    }, 0)
    
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    
    return `${hours}小時${minutes > 0 ? `${minutes}分` : ''}`
  }

  const addTimeSlot = () => {
    append({ startTime: '08:00', endTime: '17:00' })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* 基本資訊 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="班別組名稱"
          {...register('name')}
          error={errors.name?.message}
          placeholder="例如: A班、B班、三拆班"
        />
        
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            顏色標識
          </label>
          <div className="flex items-center space-x-2">
            <div 
              className="w-8 h-8 rounded-full border-2 border-gray-300"
              style={{ backgroundColor: selectedColor }}
            ></div>
            <select
              {...register('color')}
              className="flex-1 h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {predefinedColors.map((color, index) => (
                <option key={color} value={color}>
                  顏色 {index + 1}
                </option>
              ))}
            </select>
          </div>
          {errors.color && (
            <p className="text-sm text-red-600">{errors.color.message}</p>
          )}
        </div>
      </div>

      <Input
        label="描述"
        {...register('description')}
        error={errors.description?.message}
        placeholder="例如: 早班 08:00-15:00"
      />

      {/* 時間段設定 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-900">工作時間段</h4>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={addTimeSlot}
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            新增時段
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center space-x-3 bg-gray-50 rounded-lg p-3">
              <div className="flex-1 grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    開始時間
                  </label>
                  <input
                    type="time"
                    {...register(`timeSlots.${index}.startTime`)}
                    className="w-full h-8 rounded border border-gray-300 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    結束時間
                  </label>
                  <input
                    type="time"
                    {...register(`timeSlots.${index}.endTime`)}
                    className="w-full h-8 rounded border border-gray-300 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              {/* 時長顯示 */}
              <div className="text-xs text-gray-500 min-w-[60px]">
                {(() => {
                  const slot = timeSlots[index]
                  if (!slot?.startTime || !slot?.endTime) return ''
                  
                  const [startHour, startMin] = slot.startTime.split(':').map(Number)
                  const [endHour, endMin] = slot.endTime.split(':').map(Number)
                  
                  let startMinutes = startHour * 60 + startMin
                  let endMinutes = endHour * 60 + endMin
                  
                  if (endMinutes < startMinutes) endMinutes += 24 * 60
                  
                  const duration = endMinutes - startMinutes
                  const hours = Math.floor(duration / 60)
                  const minutes = duration % 60
                  
                  return `${hours}h${minutes > 0 ? `${minutes}m` : ''}`
                })()}
              </div>

              {fields.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => remove(index)}
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>

        {errors.timeSlots && (
          <p className="text-sm text-red-600">{errors.timeSlots.message}</p>
        )}
      </div>

      {/* 總時長預覽 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium text-blue-900">班別組預覽</h4>
            <p className="text-sm text-blue-700 mt-1">
              總工作時長: {calculateTotalDuration()}
            </p>
          </div>
          <div 
            className="w-12 h-12 rounded-full border-2 border-blue-300"
            style={{ backgroundColor: selectedColor }}
          ></div>
        </div>
      </div>

      {/* 狀態設定 */}
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          {...register('isActive')}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label className="text-sm font-medium text-gray-700">
          啟用此班別組
        </label>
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
          {isLoading ? '儲存中...' : (shiftGroup ? '更新' : '建立')}
        </Button>
      </div>
    </form>
  )
}