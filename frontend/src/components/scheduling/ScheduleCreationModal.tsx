import React, { useState, useEffect } from 'react'
import { useAppStore } from '../../stores'
import { Driver, Bus, Shift, Schedule } from '../../types'
import { DragItem } from '../../contexts/DragContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

interface ScheduleCreationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (scheduleData: Partial<Schedule>) => void
  dragItem: DragItem | null
  timeSlot: {
    startTime: string
    endTime: string
    date: Date
  } | null
  resourceId?: string
  resourceType?: 'driver' | 'bus'
}

export default function ScheduleCreationModal({
  isOpen,
  onClose,
  onConfirm,
  dragItem,
  timeSlot,
  resourceId,
  resourceType
}: ScheduleCreationModalProps) {
  const { drivers, buses, shifts } = useAppStore()
  
  const [selectedDriverId, setSelectedDriverId] = useState('')
  const [selectedBusId, setSelectedBusId] = useState('')
  const [selectedShiftId, setSelectedShiftId] = useState('')
  const [customStartTime, setCustomStartTime] = useState('')
  const [customEndTime, setCustomEndTime] = useState('')

  // 重置表單
  useEffect(() => {
    if (!isOpen) {
      setSelectedDriverId('')
      setSelectedBusId('')
      setSelectedShiftId('')
      setCustomStartTime('')
      setCustomEndTime('')
      return
    }

    if (!dragItem || !timeSlot) return

    // 根據拖曳項目預填表單
    switch (dragItem.type) {
      case 'driver':
        setSelectedDriverId((dragItem.data as Driver).id)
        break
      case 'bus':
        setSelectedBusId((dragItem.data as Bus).id)
        break
      case 'shift':
        const shift = dragItem.data as Shift
        setSelectedShiftId(shift.id)
        setCustomStartTime(shift.startTime)
        setCustomEndTime(shift.endTime)
        break
      case 'driver-bus-team':
        const team = dragItem.data as any
        // 對於組合，預填司機和公車
        if (team.driver?.id) {
          setSelectedDriverId(team.driver.id)
        }
        if (team.bus?.id) {
          setSelectedBusId(team.bus.id)
        }
        break
    }

    // 設定預設時間
    if (!customStartTime) {
      setCustomStartTime(timeSlot.startTime)
    }
    if (!customEndTime) {
      setCustomEndTime(timeSlot.endTime)
    }
  }, [isOpen, dragItem, timeSlot])

  const handleConfirm = () => {
    if (!timeSlot) return

    const scheduleData: Partial<Schedule> = {
      date: timeSlot.date,
      driverId: selectedDriverId,
      busId: selectedBusId,
      shiftId: selectedShiftId,
      startTime: new Date(`${timeSlot.date.toDateString()} ${customStartTime}`),
      endTime: new Date(`${timeSlot.date.toDateString()} ${customEndTime}`),
      status: 'SCHEDULED'
    }

    onConfirm(scheduleData)
    onClose()
  }

  const isFormValid = () => {
    return selectedDriverId && selectedBusId && selectedShiftId && customStartTime && customEndTime
  }

  const getModalTitle = () => {
    if (!dragItem) return '建立排班'
    
    switch (dragItem.type) {
      case 'driver':
        return `為司機 ${(dragItem.data as Driver).name} 建立排班`
      case 'bus':
        return `為公車 ${(dragItem.data as Bus).plateNumber} 建立排班`
      case 'shift':
        return `建立 ${(dragItem.data as Shift).name} 排班`
      case 'driver-bus-team':
        const team = dragItem.data as any
        return `為組合 ${team.name} 建立排班`
      default:
        return '建立排班'
    }
  }

  const availableDrivers = drivers.filter(driver => driver.status === 'AVAILABLE')
  const availableBuses = buses.filter(bus => bus.status === 'AVAILABLE')

  if (!isOpen || !timeSlot) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={getModalTitle()}>
      <div className="space-y-6">
        {/* 時間資訊 */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">排班時間</h4>
          <p className="text-sm text-gray-600">
            日期: {timeSlot.date.toLocaleDateString('zh-TW')}
          </p>
          <p className="text-sm text-gray-600">
            時間: {customStartTime} - {customEndTime}
          </p>
        </div>

        {/* 司機選擇 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            選擇司機 *
          </label>
          <select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={dragItem?.type === 'driver' || dragItem?.type === 'driver-bus-team'}
          >
            <option value="">請選擇司機</option>
            {availableDrivers.map(driver => (
              <option key={driver.id} value={driver.id}>
                {driver.name} ({driver.employeeId})
              </option>
            ))}
          </select>
        </div>

        {/* 公車選擇 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            選擇公車 *
          </label>
          <select
            value={selectedBusId}
            onChange={(e) => setSelectedBusId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={dragItem?.type === 'bus' || dragItem?.type === 'driver-bus-team'}
          >
            <option value="">請選擇公車</option>
            {availableBuses.map(bus => (
              <option key={bus.id} value={bus.id}>
                {bus.plateNumber} ({bus.model})
              </option>
            ))}
          </select>
        </div>

        {/* 班次選擇 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            選擇班次 *
          </label>
          <select
            value={selectedShiftId}
            onChange={(e) => {
              const shiftId = e.target.value
              setSelectedShiftId(shiftId)
              
              // 自動更新時間
              if (shiftId) {
                const shift = shifts.find(s => s.id === shiftId)
                if (shift) {
                  setCustomStartTime(shift.startTime)
                  setCustomEndTime(shift.endTime)
                }
              }
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={dragItem?.type === 'shift'}
          >
            <option value="">請選擇班次</option>
            {shifts.map(shift => (
              <option key={shift.id} value={shift.id}>
                {shift.name} ({shift.startTime} - {shift.endTime})
              </option>
            ))}
          </select>
        </div>

        {/* 自訂時間 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              開始時間 *
            </label>
            <input
              type="time"
              value={customStartTime}
              onChange={(e) => setCustomStartTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              結束時間 *
            </label>
            <input
              type="time"
              value={customEndTime}
              onChange={(e) => setCustomEndTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* 按鈕 */}
        <div className="flex justify-end space-x-3 pt-4">
          <Button
            variant="secondary"
            onClick={onClose}
          >
            取消
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!isFormValid()}
          >
            建立排班
          </Button>
        </div>
      </div>
    </Modal>
  )
}