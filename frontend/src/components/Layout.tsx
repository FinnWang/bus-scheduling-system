import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  HomeIcon, 
  UserGroupIcon, 
  TruckIcon, 
  ClockIcon,
  UsersIcon,
  CalendarDaysIcon 
} from '@heroicons/react/24/outline'
import { DragProvider } from '../contexts/DragContext'

interface LayoutProps {
  children: ReactNode
}

const navigation = [
  { name: '儀表板', href: '/', icon: HomeIcon },
  { name: '司機管理', href: '/drivers', icon: UserGroupIcon },
  { name: '公車管理', href: '/buses', icon: TruckIcon },
  { name: '班別管理', href: '/shifts', icon: ClockIcon },
  { name: '組合管理', href: '/teams', icon: UsersIcon },
  { name: '排班管理', href: '/scheduling', icon: CalendarDaysIcon },
]

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()

  return (
    <DragProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Sidebar */}
        <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
          <div className="flex h-16 items-center justify-center border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-900">公車排班系統</h1>
          </div>
          <nav className="mt-8 px-4">
            <ul className="space-y-2">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href
                return (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-700'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <item.icon className="mr-3 h-5 w-5" />
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        {/* Main content */}
        <div className="pl-64">
          <main className="py-8 px-8">
            {children}
          </main>
        </div>
      </div>
    </DragProvider>
  )
}