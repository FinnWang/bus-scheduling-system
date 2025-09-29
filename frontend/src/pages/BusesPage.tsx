import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { trpc } from '../utils/trpc'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import BusList from '../components/buses/BusList'
import BusForm from '../components/forms/BusForm'
import BusFilters from '../components/buses/BusFilters'
import { Bus } from '../types'

export default function BusesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBus, setEditingBus] = useState<Bus | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'AVAILABLE' | 'MAINTENANCE' | 'UNAVAILABLE' | ''>('')

  // tRPC queries and mutations
  const { 
    data: busesData = [], 
    isLoading, 
    refetch 
  } = trpc.buses.list.useQuery({
    search: search || undefined,
    status: statusFilter === '' ? undefined : statusFilter,
  })

  // 轉換資料類型以匹配前端類型定義
  const buses: Bus[] = (busesData || []).map(bus => ({
    ...bus,
    status: bus.status as 'AVAILABLE' | 'MAINTENANCE' | 'UNAVAILABLE',
  }))

  const createBus = trpc.buses.create.useMutation({
    onSuccess: () => {
      refetch()
      setIsModalOpen(false)
    },
  })

  const updateBus = trpc.buses.update.useMutation({
    onSuccess: () => {
      refetch()
      setIsModalOpen(false)
      setEditingBus(null)
    },
  })

  const deleteBus = trpc.buses.delete.useMutation({
    onSuccess: () => {
      refetch()
    },
  })

  const handleSubmit = (data: any) => {
    if (editingBus) {
      updateBus.mutate({
        id: editingBus.id,
        data,
      })
    } else {
      createBus.mutate(data)
    }
  }

  const handleEdit = (bus: Bus) => {
    setEditingBus(bus)
    setIsModalOpen(true)
  }

  const handleDelete = (bus: Bus) => {
    if (confirm(`確定要刪除公車 ${bus.plateNumber} 嗎？`)) {
      deleteBus.mutate({ id: bus.id })
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingBus(null)
  }

  const isSubmitting = createBus.isLoading || updateBus.isLoading

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">公車管理</h1>
          <p className="mt-2 text-gray-600">管理公車基本資料和狀態</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <PlusIcon className="h-5 w-5 mr-2" />
          新增公車
        </Button>
      </div>

      {/* Filters */}
      <BusFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
      />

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
              <p className="text-sm font-medium text-gray-600">總公車數</p>
              <p className="text-2xl font-bold text-gray-900">{buses.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">可</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">可用公車</p>
              <p className="text-2xl font-bold text-gray-900">
                {buses.filter(b => b.status === 'AVAILABLE').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">修</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">維修中</p>
              <p className="text-2xl font-bold text-gray-900">
                {buses.filter(b => b.status === 'MAINTENANCE').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">停</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">不可用</p>
              <p className="text-2xl font-bold text-gray-900">
                {buses.filter(b => b.status === 'UNAVAILABLE').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bus List */}
      <BusList
        buses={buses}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingBus ? '編輯公車' : '新增公車'}
        size="lg"
      >
        <BusForm
          bus={editingBus || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  )
}