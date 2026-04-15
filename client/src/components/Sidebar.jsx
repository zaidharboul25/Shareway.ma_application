import { Home, Car, MessageCircle, Sparkles, Users, LogOut, Moon, Sun } from 'lucide-react'
import { getImageUrl } from '../utils/imageHelper'

function Sidebar({ activeTab, setActiveTab, user, onLogout, isDarkMode, onToggleDarkMode }) {
    const navItems = [
        { id: 'home', icon: Home, label: 'Accueil' },
        { id: 'rides', icon: Car, label: 'Mes Trajets' },
        { id: 'chat', icon: MessageCircle, label: 'Messages' },
        { id: 'ai', icon: Sparkles, label: 'Assistant IA' },
        { id: 'community', icon: Users, label: 'Communauté' },
    ]

    return (
        <aside className="hidden md:flex flex-col pointer-events-auto fixed left-0 top-0 h-full w-72 bg-white dark:bg-gray-800 z-50 border-r border-gray-200/60 dark:border-gray-700 shadow-xl shadow-gray-200/50 dark:shadow-none">
            {/* Logo Section */}
            <div className="px-6 py-6 border-b border-gray-100 dark:border-gray-700">
                <button
                    type="button"
                    onClick={() => setActiveTab('home')}
                    className="flex items-center gap-3 w-full hover:opacity-90 transition-opacity"
                >
                    <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-purple via-purple-600 to-indigo-600 shadow-lg text-white flex-shrink-0">
                        <Car className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">ShareWay</h1>
                        <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Covoiturage intelligent</p>
                    </div>
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = activeTab === item.id
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium ${isActive
                                ? 'bg-gradient-to-r from-brand-purple/15 to-brand-purple/10 text-brand-purple shadow-sm border border-brand-purple/20'
                                : 'text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-brand-purple/90 hover:shadow-sm border border-transparent'
                                }`}
                        >
                            <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-brand-purple' : ''}`} />
                            <span className="font-semibold">{item.label}</span>
                        </button>
                    )
                })}
            </nav>

            {/* User Section */}
            <div className="px-4 py-5 border-t border-gray-100 dark:border-gray-700 bg-slate-50/50 dark:bg-gray-800/70">
                <div className="flex items-center gap-3 mb-3 px-2">
                    <img
                        src={getImageUrl(user?.avatar)}
                        alt={user?.name || 'Utilisateur'}
                        className="h-11 w-11 rounded-xl object-cover border-2 border-white shadow-md"
                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                    />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {user?.name || 'Utilisateur'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-gray-400 capitalize font-medium">
                            {user?.role || 'passager'}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onToggleDarkMode}
                    className="w-full mb-2 flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-700 transition-all duration-200 border border-transparent"
                >
                    {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    <span>{isDarkMode ? 'Mode Clair' : 'Mode Sombre'}</span>
                </button>
                <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 transition-all duration-200 border border-transparent hover:border-red-200 dark:hover:border-red-700"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Déconnexion</span>
                </button>
            </div>
        </aside>
    )
}

export default Sidebar

