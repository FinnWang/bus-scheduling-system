import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { trpc } from '../utils/trpc'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import DriverList from '../components/drivers/DriverList'
import DriverForm from '../components/forms/DriverForm'
import DriverFilters from '../components/drivers/DriverFilters'
import { Driver } from '../types'

export default function DriversPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'AVAILABLE' | 'ON_LEAVE' | 'UNAVAILABLE' | ''>('')
  const [shiftGroupFilter, setShiftGroupFilter] = useState('')

  // tRPC queries and mutations
  const { 
    data: driversData = [], 
    isLoading, 
    refetch 
  } = trpc.drivers.list.useQuery({
    search: search || undefined,
    status: statusFilter === '' ? undefined : statusFilter,
    shiftGroupId: shiftGroupFilter || undefined,
  })

  // 轉換資料類型
  const drivers = driversData as Driver[]

  const createDriver = trpc.drivers.create.useMutation({
    onSuccess: () => {
      refetch()
      setIsModalOpen(false)
    },
  })

  const updateDriver = trpc.drivers.update.useMutation({
    onSuccess: () => {
      refetch()
      setIsModalOpen(false)
      setEditingDriver(null)
    },
  })

  const deleteDriver = trpc.drivers.delete.useMutation({
    onSuccess: () => {
      refetch()
    },
  })

  const handleSubmit = (data: any) => {
    if (editingDriver) {
      updateDriver.mutate({
        id: editingDriver.id,
        data,
      })
    } else {
      createDriver.mutate(data)
    }
  }

  const handleEdit = (driver: Driver) => {
    setEditingDriver(driver)
    setIsModalOpen(true)
  }

  const handleDelete = (driver: Driver) => {
    if (confirm(`確定要刪除司機 ${driver.name} 嗎？`)) {
      deleteDriver.mutate({ id: driver.id })
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingDriver(null)
  }

  const isSubmitting = createDriver.isLoading || updateDriver.isLoading

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">司機管理</h1>
          <p className="mt-2 text-gray-600">管理司機基本資料和狀態</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <PlusIcon className="h-5 w-5 mr-2" />
          新增司機
        </Button>
      </div>

      {/* Filters */}
      <DriverFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        shiftGroupId={shiftGroupFilter}
        onShiftGroupChange={setShiftGroupFilter}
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
              <p className="text-sm font-medium text-gray-600">總司機數</p>
              <p className="text-2xl font-bold text-gray-900">{drivers.length}</p>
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
              <p className="text-sm font-medium text-gray-600">可用司機</p>
              <p className="text-2xl font-bold text-gray-900">
                {drivers.filter(d => d.status === 'AVAILABLE').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">假</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">休假司機</p>
              <p className="text-2xl font-bold text-gray-900">
                {drivers.filter(d => d.status === 'ON_LEAVE').length}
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
                {drivers.filter(d => d.status === 'UNAVAILABLE').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Driver List */}
      <DriverList
        drivers={drivers}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingDriver ? '編輯司機' : '新增司機'}
        size="lg"
      >
        <DriverForm
          driver={editingDriver || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  )
}