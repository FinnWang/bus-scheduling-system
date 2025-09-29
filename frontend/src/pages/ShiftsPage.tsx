import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { trpc } from '../utils/trpc'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ShiftGroupList from '../components/shifts/ShiftGroupList'
import ShiftGroupForm from '../components/forms/ShiftGroupForm'
import { ShiftGroup } from '../types'

export default function ShiftsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingShiftGroup, setEditingShiftGroup] = useState<ShiftGroup | null>(null)

  // tRPC queries and mutations - 使用班別組而不是班次
  const { 
    data: shiftGroupsData = [], 
    isLoading, 
    // refetch // 暫時不使用，保留供未來實作 
  } = trpc.drivers.getShiftGroups.useQuery()

  // 轉換資料類型
  const shiftGroups = shiftGroupsData as ShiftGroup[]

  // 這裡需要新增班別組的 CRUD mutations
  // 暫時使用現有的 API，後續需要建立專門的班別組管理 API

  const handleSubmit = (data: any) => {
    // TODO: 實作班別組的建立/更新邏輯
    console.log('建立/更新班別組:', data)
    setIsModalOpen(false)
  }

  const handleEdit = (shiftGroup: ShiftGroup) => {
    setEditingShiftGroup(shiftGroup)
    setIsModalOpen(true)
  }

  const handleDelete = (shiftGroup: ShiftGroup) => {
    if (confirm(`確定要刪除班別組 ${shiftGroup.name} 嗎？`)) {
      // TODO: 實作班別組刪除邏輯
      console.log('刪除班別組:', shiftGroup.id)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingShiftGroup(null)
  }

  const isSubmitting = false // TODO: 更新為實際的 loading 狀態

  // 統計資料 - 基於班別組
  const stats = {
    total: shiftGroups.length,
    active: shiftGroups.filter(sg => sg.isActive).length,
    withDrivers: shiftGroups.filter(sg => sg._count && sg._count.drivers > 0).length,
    totalDrivers: shiftGroups.reduce((sum, sg) => sum + (sg._count?.drivers || 0), 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">班別組管理</h1>
          <p className="mt-2 text-gray-600">管理司機班別組和工作時間安排</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <PlusIcon className="h-5 w-5 mr-2" />
          新增班別組
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">總</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">總班別組</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">活</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">啟用班別</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">配</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">已配司機</p>
              <p className="text-2xl font-bold text-gray-900">{stats.withDrivers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">人</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">總司機數</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDrivers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Shift Group List */}
      <ShiftGroupList
        shiftGroups={shiftGroups}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingShiftGroup ? '編輯班別組' : '新增班別組'}
        size="lg"
      >
        <ShiftGroupForm
          shiftGroup={editingShiftGroup || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  )
}