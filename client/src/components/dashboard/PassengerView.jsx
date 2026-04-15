import { Car, Clock, MapPin, Search, Star, History } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getImageUrl } from '../../utils/imageHelper'

function PassengerView({
    searchParams,
    setSearchParams,
    onSearch,
    searchLoading,
    rides,
    selectedRide,
    setSelectedRide,
    recentSearches = [],
    onReserve,
    userBookings = [],
    onOpenRequest,
}) {
    const { user } = useAuth()

    const hasRides = rides && rides.length > 0

    const handleCardClick = (ride) => {
        if (setSelectedRide) {
            setSelectedRide(ride)
        }
    }

    const formatPrice = (price) => {
        if (typeof price !== 'number') return '—'
        return `€${price.toFixed(2)}`
    }

    const getDepartureCity = (ride) => ride?.departure?.city ?? 'Ville de départ'
    const getArrivalCity = (ride) => ride?.arrival?.city ?? 'Ville d’arrivée'
    const getDepartureDateLabel = (ride) => {
        const date = ride?.departure?.date ? new Date(ride.departure.date) : null
        if (!date || Number.isNaN(date.getTime())) return 'Date à confirmer'
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const hasSelectedRide = !!selectedRide

    const getSeatsInfo = (ride) => {
        const totalSeats =
            typeof ride?.seats === 'number'
                ? ride.seats
                : typeof ride?.seatsAvailable === 'number'
                    ? ride.seatsAvailable
                    : 0
        const passengers = Array.isArray(ride?.passengers) ? ride.passengers : []
        const seatsTaken = passengers.length
        const seatsLeft = Math.max(0, totalSeats - seatsTaken)
        return { totalSeats, seatsLeft }
    }

    const hasCurrentUserBooking = (ride) => {
        const currentUserId = user?.id || user?._id
        if (!currentUserId) return false

        if (Array.isArray(ride?.passengers) && ride.passengers.length > 0) {
            return ride.passengers.some(
                (p) =>
                    p.user === currentUserId ||
                    p.user?._id === currentUserId ||
                    p.user?.toString?.() === currentUserId?.toString()
            )
        }

        if (Array.isArray(userBookings) && userBookings.length > 0) {
            return userBookings.some((b) => b.rideId === ride._id)
        }

        return false
    }

    return (
        <>
            {/* Header */}
            <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex items-center justify-between gap-4">
                <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                        Explorer
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-slate-900">
                        Trouver un trajet
                    </h1>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Covoiturage inter‑villes sécurisé, pensé pour vos déplacements quotidiens.
                    </p>
                </div>
                {onOpenRequest && (
                    <div className="flex flex-col gap-2 items-end">
                        <button
                            type="button"
                            onClick={onOpenRequest}
                            className="inline-flex items-center gap-2 rounded-2xl bg-brand-purple px-4 py-2 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:brightness-105 active:scale-95 transition-all"
                        >
                            <span>Demander un trajet</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Search form */}
            <div className="px-6 pt-5 pb-4 space-y-4 border-b border-slate-100">
                <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-500">Départ</label>
                    <input
                        type="text"
                        placeholder="Casablanca, Rabat..."
                        value={searchParams.departureCity}
                        onChange={(e) =>
                            setSearchParams((prev) => ({ ...prev, departureCity: e.target.value }))
                        }
                        className="w-full rounded-2xl bg-gray-100 dark:bg-gray-700 border border-slate-100 dark:border-gray-700 px-4 py-2.5 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-transparent"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-500">Destination</label>
                    <input
                        type="text"
                        placeholder="Marrakech, Fès..."
                        value={searchParams.arrivalCity}
                        onChange={(e) =>
                            setSearchParams((prev) => ({ ...prev, arrivalCity: e.target.value }))
                        }
                        className="w-full rounded-2xl bg-gray-100 dark:bg-gray-700 border border-slate-100 dark:border-gray-700 px-4 py-2.5 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 focus:border-transparent"
                    />
                </div>
                <button
                    type="button"
                    onClick={onSearch}
                    disabled={searchLoading}
                    className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-purple px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-purple/90 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                    {searchLoading ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                        <Search className="w-4 h-4" />
                    )}
                    <span>Rechercher</span>
                </button>
            </div>

            {/* Results list + last searches OR selected ride details */}
            <div className="flex-1 px-6 py-5 overflow-y-auto space-y-5">
                {!hasSelectedRide && (
                    <>
                        {/* Last searches / favorites */}
                        {recentSearches.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                                        <History className="w-4 h-4 text-brand-purple" />
                                        <span>Dernières recherches</span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {recentSearches.map((item, idx) => (
                                        <button
                                            key={`${item.departureCity}-${item.arrivalCity}-${idx}`}
                                            type="button"
                                            onClick={() =>
                                                setSearchParams({
                                                    departureCity: item.departureCity,
                                                    arrivalCity: item.arrivalCity,
                                                })
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-200 px-3 py-1.5 text-[11px] text-slate-600 hover:border-brand-purple/40 hover:bg-white transition-colors"
                                        >
                                            <MapPin className="w-3 h-3 text-brand-purple" />
                                            <span>
                                                {item.departureCity || 'Ville ?'} → {item.arrivalCity || 'Ville ?'}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Results */}
                        <div className="space-y-3">
                            {searchLoading ? (
                                <div className="flex h-full flex-col items-center justify-center text-center text-sm text-slate-500 gap-3">
                                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-purple border-t-transparent" />
                                    <p>Recherche en cours...</p>
                                </div>
                            ) : !hasRides ? (
                                <div className="flex h-full flex-col items-center justify-center text-center text-sm text-slate-500 gap-3 py-10">
                                    <div className="h-24 w-24 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-300 mb-2">
                                        <Car className="w-10 h-10" />
                                    </div>
                                    <p className="font-medium text-slate-700">Aucun trajet trouvé</p>
                                    <p className="text-xs text-slate-500 max-w-xs">
                                        Essayez une autre combinaison de villes ou revenez plus tard pour découvrir
                                        de nouveaux trajets.
                                    </p>
                                </div>
                            ) : (
                                rides.map((ride) => (
                                    <button
                                        key={ride._id}
                                        type="button"
                                        onClick={() => handleCardClick(ride)}
                                        className="w-full text-left rounded-3xl bg-slate-50/80 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 hover:border-brand-purple/40 hover:bg-white dark:hover:bg-gray-800 transition-all p-6 flex flex-col gap-3 shadow-xl shadow-gray-200/50 dark:shadow-none"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={getImageUrl(ride?.driver?.avatar)}
                                                    alt={ride?.driver?.name || 'Conducteur'}
                                                    className="h-10 w-10 rounded-2xl object-cover border border-white shadow-sm"
                                                    onError={(e) => { e.target.src = '/default-avatar.png' }}
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">
                                                        {ride?.driver?.name || 'Conducteur·rice ShareWay'}
                                                    </p>
                                                    <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                                        <span>{ride?.driver?.rating ?? '4.8'}</span>
                                                        <span className="text-slate-400">
                                                            · {ride?.driver?.rides ?? '120'}+ trajets
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-semibold text-brand-purple">
                                                    {formatPrice(ride?.price)}
                                                </p>
                                                <p className="mt-1 text-[11px] text-slate-500">
                                                    {(() => {
                                                        const { seatsLeft } = getSeatsInfo(ride)
                                                        return `${seatsLeft} place${seatsLeft > 1 ? 's' : ''
                                                            } restantes`
                                                    })()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between text-xs text-slate-500">
                                            <div className="flex items-center gap-1.5">
                                                <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                                                <span className="font-medium text-slate-700">
                                                    {getDepartureCity(ride)} → {getArrivalCity(ride)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{getDepartureDateLabel(ride)}</span>
                                            </div>
                                        </div>

                                        {ride?.preferences?.ladiesOnly && (
                                            <div className="flex items-center gap-2 pt-1">
                                                <span className="inline-flex items-center rounded-full bg-pink-100 px-2 py-0.5 text-[11px] font-semibold text-pink-600">
                                                    👩 Réservé aux femmes
                                                </span>
                                            </div>
                                        )}
                                    </button>
                                ))
                            )}
                        </div>
                    </>
                )}

                {/* Selected ride details panel */}
                {hasSelectedRide && (
                    <div className="space-y-4">
                        <button
                            type="button"
                            onClick={() => setSelectedRide(null)}
                            className="text-xs text-slate-500 hover:text-slate-800 mb-1"
                        >
                            ← Retour aux résultats
                        </button>

                        <div className="rounded-3xl bg-slate-50/90 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 p-6 space-y-3 shadow-xl shadow-gray-200/50 dark:shadow-none">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={getImageUrl(selectedRide?.driver?.avatar)}
                                        alt={selectedRide?.driver?.name || 'Conducteur'}
                                        className="h-11 w-11 rounded-2xl object-cover border border-white shadow-sm"
                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {selectedRide?.driver?.name || 'Conducteur·rice ShareWay'}
                                        </p>
                                        <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                            <span>{selectedRide?.driver?.rating ?? '4.8'}</span>
                                            <span className="text-slate-400">
                                                · {selectedRide?.driver?.rides ?? '120'}+ trajets
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-brand-purple">
                                        {formatPrice(selectedRide?.price)}
                                    </p>
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        {(() => {
                                            const { seatsLeft } = getSeatsInfo(selectedRide)
                                            return `${seatsLeft} place${seatsLeft > 1 ? 's' : ''
                                                } restantes`
                                        })()}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2 text-xs text-slate-600">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Trajet</span>
                                    <span className="font-medium text-slate-900">
                                        {getDepartureCity(selectedRide)} → {getArrivalCity(selectedRide)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Départ</span>
                                    <span className="font-medium text-slate-900">
                                        {getDepartureDateLabel(selectedRide)}
                                    </span>
                                </div>
                            </div>

                            {selectedRide?.preferences?.ladiesOnly && (
                                <div className="flex items-center gap-2 pt-1">
                                    <span className="inline-flex items-center rounded-full bg-pink-100 px-2 py-0.5 text-[11px] font-semibold text-pink-600">
                                        👩 Réservé aux femmes
                                    </span>
                                </div>
                            )}

                            {(() => {
                                const alreadyBooked = hasCurrentUserBooking(selectedRide)
                                const { seatsLeft } = getSeatsInfo(selectedRide)

                                if (alreadyBooked) {
                                    return (
                                        <div className="mt-3 w-full inline-flex items-center justify-center rounded-2xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 border border-emerald-200">
                                            Réservation confirmée
                                        </div>
                                    )
                                }

                                const isFull = seatsLeft <= 0

                                return (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            !isFull && onReserve && onReserve(selectedRide)
                                        }
                                        disabled={isFull}
                                        className={`mt-3 w-full inline-flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-md active:scale-[0.98] transition-all ${isFull
                                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                            : 'bg-brand-purple text-white hover:bg-brand-purple/90'
                                            }`}
                                    >
                                        <span>
                                            {isFull ? 'Trajet complet' : 'Réserver ce trajet'}
                                        </span>
                                        {!isFull && (
                                            <span className="text-xs text-brand-light">
                                                Paiement sécurisé bientôt disponible
                                            </span>
                                        )}
                                    </button>
                                )
                            })()}
                        </div>
                    </div>
                )}
            </div>

            <div className="px-6 pb-4 pt-1 border-t border-slate-100 text-[11px] text-slate-400">
                Optimisé pour trouver rapidement des covoiturages entre les principales villes du Maroc.
            </div>
        </>
    )
}

export default PassengerView

