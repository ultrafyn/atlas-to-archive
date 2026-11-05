import { useNavigate } from '@/lib/router-compat'
import { useAuthStore } from '@/stores/auth.store'
import { Map, LogOut, MapPin, FileText, BarChart3, User, Check, Building2 } from 'lucide-react'

export const ProtectedDashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    { icon: Map, label: 'Interactive Map', desc: 'Draw polygons and search locations', path: '/map' },
    { icon: MapPin, label: 'Saved Locations', desc: 'View all your saved lands', path: '/lands' },
    { icon: Building2, label: 'Agency Portal', desc: 'Manage your agency land archive', path: '/agency' },
    { icon: FileText, label: 'Reports', desc: 'Generate PDF reports', path: '/lands' },
  ]

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      <nav className="dashboard-navbar bg-white border-b border-slate-200 py-4 px-6">
        <div className="dashboard-navbar-content flex justify-between items-center max-w-7xl mx-auto">
          <div className="dashboard-navbar-logo flex items-center gap-8">
            <h1 className="dashboard-navbar-title flex items-center gap-2 text-teal-700 font-bold text-xl">
              <Map size={28} />
              Land Locator
            </h1>
            <div className="dashboard-navbar-links flex items-center gap-1">
              <button type="button" onClick={() => navigate('/map')} className="dashboard-navbar-link px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-teal-700 transition-all">
                Map
              </button>
              <button type="button" onClick={() => navigate('/lands')} className="dashboard-navbar-link px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-teal-700 transition-all">
                Locations
              </button>
              <button type="button" onClick={() => navigate('/agency')} className="dashboard-navbar-link px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-teal-700 transition-all">
                Agency
              </button>
            </div>
          </div>
          <div className="dashboard-navbar-actions flex items-center gap-4">
            <span className="dashboard-navbar-user flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              <User size={14} />
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="dashboard-navbar-logout flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="dashboard-main bg-slate-50 min-h-[calc(100vh-73px)] p-8">
        {/* Header */}
        <div className="dashboard-header mb-10">
          <h2 className="dashboard-heading text-3xl font-bold text-slate-900">
            Welcome back!
          </h2>
          <p className="dashboard-subtitle text-slate-500 text-lg">Start by drawing on the map or managing your saved locations</p>
        </div>

        {/* Navigation Cards */}
        <div className="dashboard-cards-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {navItems.map((item, idx) => {
            const Icon = item.icon

            return (
              <div key={idx} className="dashboard-card bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group" onClick={() => navigate(item.path)}>
                <div className="dashboard-card-icon w-12 h-12 bg-teal-50 text-teal-700 rounded-xl flex items-center justify-center mb-4 group-hover:bg-teal-700 group-hover:text-white transition-all">
                  <Icon size={24} />
                </div>
                <h2 className="dashboard-card-title text-xl font-bold text-slate-900 mb-2">{item.label}</h2>
                <p className="dashboard-card-description text-slate-500 text-sm mb-6 leading-relaxed">{item.desc}</p>
                <button type="button" className="dashboard-card-button w-full py-2 px-4 rounded-lg bg-teal-50 text-teal-700 font-semibold text-sm hover:bg-teal-700 hover:text-white transition-all flex items-center justify-center gap-2 active:scale-95">
                  Go <span className="text-lg">→</span>
                </button>
              </div>
            )
          })}
        </div>

        {/* Features Section */}
        <div className="dashboard-features bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <h3 className="dashboard-features-title flex items-center gap-2 text-xl font-bold text-slate-900 mb-6">
            <BarChart3 size={24} className="text-teal-700" />
            Platform Features
          </h3>
          <div className="dashboard-features-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="dashboard-feature-item flex gap-4">
              <div className="dashboard-feature-icon w-6 h-6 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center shrink-0">
                <Check size={14} strokeWidth={3} />
              </div>
              <div className="dashboard-feature-content">
                <h4 className="dashboard-feature-name font-bold text-slate-900 text-sm">Draw & Save Lands</h4>
                <p className="dashboard-feature-description text-slate-500 text-xs leading-relaxed">Draw polygons on satellite map and save your land locations</p>
              </div>
            </div>
            <div className="dashboard-feature-item flex gap-4">
              <div className="dashboard-feature-icon w-6 h-6 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center shrink-0">
                <Check size={14} strokeWidth={3} />
              </div>
              <div className="dashboard-feature-content">
                <h4 className="dashboard-feature-name font-bold text-slate-900 text-sm">Generate Reports</h4>
                <p className="dashboard-feature-description text-slate-500 text-xs leading-relaxed">Create beautiful PDF reports with land metrics</p>
              </div>
            </div>
            <div className="dashboard-feature-item flex gap-4">
              <div className="dashboard-feature-icon w-6 h-6 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center shrink-0">
                <Check size={14} strokeWidth={3} />
              </div>
              <div className="dashboard-feature-content">
                <h4 className="dashboard-feature-name font-bold text-slate-900 text-sm">Terrain Analysis</h4>
                <p className="dashboard-feature-description text-slate-500 text-xs leading-relaxed">Analyze elevation data and terrain difficulty</p>
              </div>
            </div>
            <div className="dashboard-feature-item flex gap-4">
              <div className="dashboard-feature-icon w-6 h-6 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center shrink-0">
                <Check size={14} strokeWidth={3} />
              </div>
              <div className="dashboard-feature-content">
                <h4 className="dashboard-feature-name font-bold text-slate-900 text-sm">Share Locations</h4>
                <p className="dashboard-feature-description text-slate-500 text-xs leading-relaxed">Create public share links with expiration dates</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ProtectedDashboard


