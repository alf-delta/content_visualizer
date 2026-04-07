import { Outlet } from 'react-router-dom'
import TopBar from './TopBar'
import BottomBar from './BottomBar'

export default function AppLayout() {
  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ background: 'oklch(0.924 0.010 82)' }}
    >
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
      <BottomBar />
    </div>
  )
}
