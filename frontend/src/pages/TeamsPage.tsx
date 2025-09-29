import { useState } from 'react'
import { PlusIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { trpc } from '../utils/trpc'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import TeamList from '../components/teams/TeamList'
import TeamForm from '../components/forms/TeamForm'
import TeamBuilder from '../components/teams/TeamBuilder'
import { DragProvider } from '../contexts/DragContext'
import { DriverBusTeam } from '../types'

export default function TeamsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isBuilderOpen, setIsBuilderOpen] = useState(false)
  const [, setEditingTeam] = useState<DriverBusTeam | null>(null)

  // tRPC queries and mutations
  const { 
    data: drivers = [], 
    refetch: refetchDrivers 
  } = trpc.drivers.list.useQuery({})

  const { 
    data: buses = [], 
    refetch: refetchBuses 
  } = trpc.buses.list.useQuery({})

  // 獲取所有組合
  const teams = drivers.flatMap(driver => 
    driver.driverBusTeams?.map(team => ({
      ...team,
      driver,
    })) || []
  ) as (DriverBusTeam & { driver: any })[]

  const createTeam = trpc.drivers.createDriverBusTeam.useMutation({
    onSuccess: () => {
      refetchDrivers()
      refetchBuses()
      setIsModalOpen(false)
    },
  })

  const deleteTeam = trpc.drivers.deleteDriverBusTeam.useMutation({
    onSuccess: () => {
      refetchDrivers()
      refetchBuses()
    },
  })

  const handleSubmit = (data: any) => {
    createTeam.mutate(data)
  }

  const handleDelete = (team: DriverBusTeam) => {
    if (confirm(`確定要刪除組合 ${team.name} 嗎？`)) {
      deleteTeam.mutate({ id: team.id })
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingTeam(null)
  }

  const isSubmitting = createTeam.isLoading

  // 統計資料
  const stats = {
    total: teams.length,
    primary: teams.filter(t => t.priority === 1).length,
    backup: teams.filter(t => t.priority > 1).length,
    active: teams.filter(t => t.isActive).length,
  }

  return (
    <DragProvider>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">司機-公車組合管理</h1>
          <p className="mt-2 text-gray-600">管理司機和公車的固定搭配關係</p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="secondary"
            onClick={() => setIsBuilderOpen(true)}
          >
            <UserGroupIcon className="h-5 w-5 mr-2" />
            拖曳建立組合
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <PlusIcon className="h-5 w-5 mr-2" />
            新增組合
          </Button>
        </div>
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
              <p className="text-sm font-medium text-gray-600">總組合數</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">主</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">主要組合</p>
              <p className="text-2xl font-bold text-gray-900">{stats.primary}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">備</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">備用組合</p>
              <p className="text-2xl font-bold text-gray-900">{stats.backup}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-medium">活</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">啟用組合</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Team List */}
      <TeamList
        teams={teams}
        onDelete={handleDelete}
        isLoading={false}
      />

      {/* Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="新增司機-公車組合"
        size="lg"
      >
        <TeamForm
          drivers={drivers as any}
          buses={buses as any}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Team Builder Modal */}
      <Modal
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        title="拖曳建立組合"
        size="xl"
      >
        <TeamBuilder
          drivers={drivers as any}
          buses={buses as any}
          onCreateTeam={handleSubmit}
          onClose={() => setIsBuilderOpen(false)}
        />
      </Modal>
      </div>
    </DragProvider>
  )
}