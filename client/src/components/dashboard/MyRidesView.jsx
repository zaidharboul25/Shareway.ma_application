import { useEffect } from 'react'
import {
    MapPin,
    Clock,
    User,
    Car,
    MessageCircle,
    CalendarClock,
    CheckCircle2,
    Users,
    Navigation,
} from 'lucide-react'
import { getImageUrl } from '../../utils/imageHelper'

function MyRidesView({ user, rides = [], isLoading, selectedRide, onSelectRide, onContactDriver, onRefresh }) {
    const handleRideClick = (ride) => {
        if (!onSelectRide) return
        // Toggle : cliquer à nouveau désélectionne
        if (selectedRide && selectedRide._id === ride._id) {
            onSelectRide(null)
        } else {
            onSelectRide(ride)
        }
    }
    // Rafraîchir au montage
    useEffect(() => {
        if (onRefresh) onRefresh()
    }, [])

    const getDepartureCity = (ride) => ride?.departure?.city || 'Ville de départ'
    const getArrivalCity = (ride) => ride?.arrival?.city || "Ville d'arrivée"

    const getDepartureDateLabel = (ride) => {
        const dateStr = ride?.departure?.date || ride?.departureTime
        if (!dateStr) return 'Date à confirmer'
        const date = new Date(dateStr)
        return date.toLocaleDateString('fr-FR', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const getTimeUntilDeparture = (ride) => {
        const dateStr = ride?.departure?.date || ride?.departureTime
        if (!dateStr) return null
        const now = new Date()
        const departure = new Date(dateStr)
        const diffMs = departure - now
        if (diffMs < 0) return 'Passé'
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
        if (diffHours > 24) {
            const days = Math.floor(diffHours / 24)
            return `Dans ${days}j`
        }
        if (diffHours > 0) return `Dans ${diffHours}h${diffMins > 0 ? diffMins + 'min' : ''}`
        return `Dans ${diffMins}min`
    }

    const getSeatsInfo = (ride) => {
        const total = ride?.seats || ride?.seatsAvailable || 0
        const taken = Array.isArray(ride?.passengers)
            ? ride.passengers.filter((p) => p.status === 'confirmed' || !p.status).length
            : 0
        return { total, taken, remaining: total - taken }
    }

    const getBookingStatus = (ride) => {
        if (!Array.isArray(ride?.passengers) || !user) return null
        const booking = ride.passengers.find(
            (p) => p.user?._id === user.id || p.user === user.id
        )
        return booking?.status || 'confirmed'
    }

    // Séparer les trajets par type
    const driverRides = rides.filter((r) => r._viewType === 'driver')
    const passengerRides = rides.filter((r) => r._viewType === 'passenger')

    // Si l'utilisateur est un passager pur, tous ses rides sont de type passenger
    const showDriverSection = driverRides.length > 0
    const showPassengerSection = passengerRides.length > 0

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                    Mes Trajets
                </p>
                <h1 className="mt-1 text-lg font-semibold text-slate-900">
                    Vos réservations & publications
                </h1>
                <p className="text-[11px] text-slate-500 mt-0.5">
                    {rides.length} trajet{rides.length > 1 ? 's' : ''} au total
                </p>
            </div>

            {/* Contenu scrollable */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-8 h-8 border-3 border-brand-purple border-t-transparent rounded-full animate-spin" />
                    </div>
                )}

                {!isLoading && rides.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                        <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                            <Car className="w-8 h-8 text-slate-400" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-700">Aucun trajet</p>
                            <p className="text-[11px] text-slate-500 mt-1 max-w-[200px]">
                                Réservez un trajet ou publiez-en un pour commencer.
                            </p>
                        </div>
                    </div>
                )}

                {/* ===== SECTION CONDUCTEUR ===== */}
                {showDriverSection && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 px-1">
                            <div className="h-5 w-5 rounded-md bg-brand-purple/10 flex items-center justify-center">
                                <Navigation className="w-3 h-3 text-brand-purple" />
                            </div>
                            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                                Publiés par vous ({driverRides.length})
                            </p>
                        </div>

                        {driverRides.map((ride) => {
                            const seats = getSeatsInfo(ride)
                            const timeLeft = getTimeUntilDeparture(ride)
                            const isPast = timeLeft === 'Passé'

                            return (
                                <div
                                    key={ride._id}
                                    onClick={() => handleRideClick(ride)}
                                    className={`rounded-2xl border p-3 space-y-2 transition-all cursor-pointer ${selectedRide?._id === ride._id
                                        ? 'border-brand-purple ring-2 ring-brand-purple/30 bg-brand-purple/5 shadow-md'
                                        : isPast
                                            ? 'bg-slate-50/60 border-slate-100 opacity-70 hover:opacity-90'
                                            : 'bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200'
                                        }`}
                                >
                                    {/* Trajet */}
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-xl bg-brand-purple/10 flex items-center justify-center text-brand-purple">
                                                <MapPin className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-slate-900">
                                                    {getDepartureCity(ride)} → {getArrivalCity(ride)}
                                                </p>
                                                <p className="text-[10px] text-slate-500">
                                                    {getDepartureDateLabel(ride)}
                                                </p>
                                            </div>
                                        </div>
                                        {timeLeft && (
                                            <span
                                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isPast
                                                    ? 'bg-slate-200 text-slate-500'
                                                    : 'bg-emerald-50 text-emerald-600'
                                                    }`}
                                            >
                                                <Clock className="w-3 h-3 inline mr-0.5" />
                                                {timeLeft}
                                            </span>
                                        )}
                                    </div>

                                    {/* Infos */}
                                    <div className="flex items-center justify-between text-[10px] px-1">
                                        <span className="flex items-center gap-1 text-slate-500">
                                            <Users className="w-3 h-3" />
                                            {seats.taken}/{seats.total} places
                                        </span>
                                        <span className="font-semibold text-brand-purple">
                                            {ride.price?.toFixed(2) || '—'} MAD
                                        </span>
                                        <span
                                            className={`px-2 py-0.5 rounded-full font-semibold ${ride.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-600'
                                                : ride.status === 'full'
                                                    ? 'bg-amber-50 text-amber-600'
                                                    : 'bg-slate-100 text-slate-500'
                                                }`}
                                        >
                                            {ride.status === 'active'
                                                ? 'Actif'
                                                : ride.status === 'full'
                                                    ? 'Complet'
                                                    : ride.status === 'cancelled'
                                                        ? 'Annulé'
                                                        : ride.status}
                                        </span>
                                    </div>

                                    {/* Passagers */}
                                    {Array.isArray(ride.passengers) && ride.passengers.length > 0 && (
                                        <div className="flex items-center gap-1 px-1">
                                            <span className="text-[10px] text-slate-400 mr-1">
                                                Passagers:
                                            </span>
                                            {ride.passengers
                                                .filter((p) => p.user)
                                                .slice(0, 4)
                                                .map((p, i) => (
                                                    <img
                                                        key={i}
                                                        src={getImageUrl(p.user?.avatar)}
                                                        alt={p.user?.name || 'Passager'}
                                                        className="h-5 w-5 rounded-full object-cover border border-white shadow-sm"
                                                        title={p.user?.name || 'Passager'}
                                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                                    />
                                                ))}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* ===== SECTION PASSAGER (Réservations) ===== */}
                {showPassengerSection && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 px-1">
                            <div className="h-5 w-5 rounded-md bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            </div>
                            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                                Vos réservations ({passengerRides.length})
                            </p>
                        </div>

                        {passengerRides.map((ride) => {
                            const timeLeft = getTimeUntilDeparture(ride)
                            const isPast = timeLeft === 'Passé'
                            const status = getBookingStatus(ride)
                            const driverName = ride.driver?.name || 'Conducteur'
                            const driverId = ride.driver?._id || ride.driver

                            return (
                                <div
                                    key={ride._id}
                                    onClick={() => handleRideClick(ride)}
                                    className={`rounded-2xl border p-3 space-y-2.5 transition-all cursor-pointer ${selectedRide?._id === ride._id
                                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50/50 shadow-md'
                                        : isPast
                                            ? 'bg-slate-50/60 border-slate-100 opacity-70 hover:opacity-90'
                                            : 'bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200'
                                        }`}
                                >
                                    {/* Trajet */}
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                                <MapPin className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-slate-900">
                                                    {getDepartureCity(ride)} → {getArrivalCity(ride)}
                                                </p>
                                                <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                                    <CalendarClock className="w-3 h-3" />
                                                    {getDepartureDateLabel(ride)}
                                                </p>
                                            </div>
                                        </div>
                                        {timeLeft && (
                                            <span
                                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isPast
                                                    ? 'bg-slate-200 text-slate-500'
                                                    : 'bg-blue-50 text-blue-600'
                                                    }`}
                                            >
                                                <Clock className="w-3 h-3 inline mr-0.5" />
                                                {timeLeft}
                                            </span>
                                        )}
                                    </div>

                                    {/* Conducteur + Statut */}
                                    <div className="flex items-center justify-between px-1">
                                        <div className="flex items-center gap-2">
                                            <img
                                                src={getImageUrl(ride.driver?.avatar)}
                                                alt={driverName}
                                                className="h-6 w-6 rounded-full object-cover border border-slate-200"
                                                onError={(e) => { e.target.src = '/default-avatar.png' }}
                                            />
                                            <div>
                                                <p className="text-[11px] font-semibold text-slate-700">
                                                    <User className="w-3 h-3 inline mr-0.5 text-brand-purple" />
                                                    {driverName}
                                                </p>
                                                <p className="text-[10px] text-slate-400">
                                                    Conducteur
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${status === 'confirmed'
                                                ? 'bg-emerald-50 text-emerald-600'
                                                : status === 'pending'
                                                    ? 'bg-amber-50 text-amber-600'
                                                    : 'bg-red-50 text-red-600'
                                                }`}
                                        >
                                            <CheckCircle2 className="w-3 h-3" />
                                            {status === 'confirmed'
                                                ? 'Confirmé'
                                                : status === 'pending'
                                                    ? 'En attente'
                                                    : 'Annulé'}
                                        </span>
                                    </div>

                                    {/* Prix + Bouton Contacter */}
                                    <div className="flex items-center justify-between px-1">
                                        <span className="text-xs font-bold text-brand-purple">
                                            {ride.price?.toFixed(2) || '—'} MAD
                                        </span>
                                        {!isPast && driverId && onContactDriver && (
                                            <button
                                                type="button"
                                                onClick={() => onContactDriver(driverId)}
                                                className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-3 py-1.5 rounded-full bg-brand-purple text-white hover:bg-brand-purple/90 active:scale-[0.97] transition-all shadow-sm"
                                            >
                                                <MessageCircle className="w-3 h-3" />
                                                Contacter
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default MyRidesView
