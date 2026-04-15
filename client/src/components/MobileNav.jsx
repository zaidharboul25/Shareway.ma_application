import { Home, Car, MessageCircle, Sparkles, Users } from 'lucide-react'

function MobileNav({ activeTab, setActiveTab }) {
    const navItems = [
        { id: 'home', icon: Home, label: 'Accueil' },
        { id: 'rides', icon: Car, label: 'Trajets' },
        { id: 'chat', icon: MessageCircle, label: 'Chat' },
        { id: 'ai', icon: Sparkles, label: 'IA' },
        { id: 'community', icon: Users, label: 'Commu' },
    ]

    return (
        <nav className="md:hidden pointer-events-auto fixed bottom-0 left-0 right-0 z-[100] bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border-t border-gray-200 dark:border-gray-700 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-around h-16 w-full max-w-md mx-auto px-2">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = activeTab === item.id

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-all duration-200 active:scale-95 ${isActive
                                ? 'text-[#5B60EE]'
                                : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                                }`}
                        >
                            <div className={`relative p-1.5 rounded-xl transition-colors ${isActive ? 'bg-[#5B60EE]/10' : 'bg-transparent'}`}>
                                <Icon
                                    className={`w-5 h-5 ${isActive ? 'fill-current' : ''}`}
                                    strokeWidth={isActive ? 2.5 : 2}
                                />
                                {item.id === 'chat' && (
                                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 border border-white hidden" />
                                )}
                            </div>
                            <span className={`text-[10px] font-medium leading-none ${isActive ? 'opacity-100' : 'opacity-80'}`}>
                                {item.label}
                            </span>
                        </button>
                    )
                })}
            </div>
        </nav>
    )
}

export default MobileNav
