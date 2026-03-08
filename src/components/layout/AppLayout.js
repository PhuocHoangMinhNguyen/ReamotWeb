import React, { useState } from 'react'
import { NavLink, useNavigate, useMatch, Outlet } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { ClipboardList, Pill, LogOut, Menu, X, Stethoscope } from 'lucide-react'
import { toast } from 'sonner'
import { signOut } from '../../store/slices/authSlice'
import { cn } from '../../lib/utils'

const NavItem = ({ to, icon: Icon, label }) => {
  const match = useMatch({ path: to, end: false })
  return (
    <NavLink
      to={to}
      aria-current={match ? 'page' : undefined}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900',
          isActive && 'bg-blue-50 text-blue-700 font-medium'
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </NavLink>
  )
}

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const auth = useSelector((state) => state.firebase.auth)

  const handleSignOut = async () => {
    try {
      await dispatch(signOut()).unwrap()
      navigate('/signin')
    } catch (err) {
      toast.error(err?.message || 'Sign out failed')
    }
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 flex h-full w-64 flex-col bg-white border-r border-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 lg:z-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-200">
          <Stethoscope className="h-5 w-5 text-blue-600" />
          <span className="text-lg font-bold text-slate-900">Reamot</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          <NavItem to="/prescriptions" icon={ClipboardList} label="Prescriptions" />
          <NavItem to="/medicines" icon={Pill} label="Medicines" />
        </nav>

        {/* User / Logout */}
        <div className="border-t border-slate-200 p-3">
          <div className="mb-1 px-3 py-1.5">
            <p className="text-xs text-slate-400">Signed in as</p>
            <p className="text-xs font-medium text-slate-600 truncate">{auth.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-blue-600" />
            <span className="text-base font-bold text-slate-900">Reamot</span>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
