import { Sparkles, MapPin, AlertTriangle, CloudRain, Compass } from 'lucide-react'

const popularPlaces = [
    {
        city: 'Marrakech',
        label: 'Place Jemaa el-Fna',
        tag: 'Culture & food',
    },
    {
        city: 'Chefchaouen',
        label: 'Vieille Médina bleue',
        tag: 'Photo spots',
    },
    {
        city: 'Agadir',
        label: 'Corniche & plage',
        tag: 'Détente',
    },
]

const localAlerts = [
    {
        type: 'Arnaques',
        icon: AlertTriangle,
        color: 'text-orange-500',
        bg: 'bg-orange-50',
        description: 'Attention aux faux chauffeurs aux abords des gares routières.',
    },
    {
        type: 'Météo',
        icon: CloudRain,
        color: 'text-sky-500',
        bg: 'bg-sky-50',
        description: 'Risque de pluie sur l’axe Rabat – Tanger en soirée.',
    },
]

function TravelerView({ user, onOpenRequest, onNavigateToAI }) {
    return (
        <>
            {/* Header */}
            <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                        Voyageur
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-slate-900">
                        Assistant Co‑Journey
                    </h1>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Planifiez vos itinéraires et découvrez les meilleurs spots en toute sécurité.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-6 py-4 overflow-y-auto space-y-5">
                {/* IA CTA */}
                <div className="rounded-2xl bg-gradient-to-r from-brand-purple to-indigo-600 text-white p-4 flex items-center justify-between gap-3 shadow-md">
                    <div>
                        <p className="text-xs text-white/80">Assistant IA</p>
                        <p className="mt-1 text-lg font-semibold">
                            {user?.name ? `Bonjour ${user.name.split(' ')[0]} !` : 'Bonjour voyageur !'}
                        </p>
                        <p className="mt-1 text-[11px] text-white/80">
                            Décrivez votre prochain voyage, Co‑Journey s’occupe du reste.
                        </p>
                    </div>
                    <Sparkles className="w-8 h-8 text-yellow-200 flex-shrink-0" />
                </div>

                <div className="flex flex-col gap-2">
                    <button
                        type="button"
                        onClick={onNavigateToAI}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#5B60EE] px-4 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:brightness-105 active:scale-[0.98] transition-all"
                    >
                        <Compass className="w-4 h-4" />
                        <span>Créer un itinéraire IA</span>
                    </button>
                    {onOpenRequest && (
                        <button
                            type="button"
                            onClick={onOpenRequest}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-brand-purple shadow-md border border-brand-purple/30 hover:bg-brand-light"
                        >
                            <span>Demander un trajet</span>
                        </button>
                    )}
                </div>

                {/* Popular places */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Lieux populaires
                        </h2>
                        <span className="text-[11px] text-slate-400">Suggestions pour vous</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {popularPlaces.map((place) => (
                            <div
                                key={place.label}
                                className="rounded-2xl bg-slate-50/80 border border-slate-100 p-3 flex flex-col gap-2 text-xs shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-8 rounded-xl bg-brand-purple/10 flex items-center justify-center text-brand-purple">
                                            <MapPin className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900">
                                                {place.city}
                                            </p>
                                            <p className="text-[11px] text-slate-500">{place.label}</p>
                                        </div>
                                    </div>
                                </div>
                                <span className="inline-flex w-fit rounded-full bg-brand-light/70 px-2 py-0.5 text-[10px] text-brand-purple font-medium">
                                    {place.tag}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Local alerts */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Alertes locales
                        </h2>
                        <span className="text-[11px] text-slate-400">
                            Mise à jour temps réel (bientôt)
                        </span>
                    </div>
                    <div className="space-y-2">
                        {localAlerts.map((alert) => {
                            const Icon = alert.icon
                            return (
                                <div
                                    key={alert.type}
                                    className={`flex items-start gap-2 rounded-2xl ${alert.bg} border border-slate-100 px-3 py-2.5 text-[11px] text-slate-700`}
                                >
                                    <Icon className={`w-4 h-4 mt-0.5 ${alert.color}`} />
                                    <div>
                                        <p className="font-semibold text-slate-800 mb-0.5">
                                            {alert.type}
                                        </p>
                                        <p>{alert.description}</p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            <div className="px-6 pb-4 pt-1 border-t border-slate-100 text-[11px] text-slate-400">
                Idéal pour les voyageurs fréquents et les touristes souhaitant optimiser leurs trajets.
            </div>
        </>
    )
}

export default TravelerView

