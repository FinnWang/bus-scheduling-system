import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import DriversPage from './pages/DriversPage'
import BusesPage from './pages/BusesPage'
import ShiftsPage from './pages/ShiftsPage'
import TeamsPage from './pages/TeamsPage'
import SchedulingPage from './pages/SchedulingPage'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/drivers" element={<DriversPage />} />
        <Route path="/buses" element={<BusesPage />} />
        <Route path="/shifts" element={<ShiftsPage />} />
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/scheduling" element={<SchedulingPage />} />
      </Routes>
    </Layout>
  )
}

export default App